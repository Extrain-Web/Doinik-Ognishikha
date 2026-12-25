<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Post;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/** Photo library. Photos are stored in storage/app/public/media. */
class MediaController extends Controller
{
    private const MAX_WIDTH = 1600;

    public function index(Request $request): Response|JsonResponse
    {
        $q = trim($request->string('q')->toString());
        $files = Media::with('user')
            ->when($request->user()->isReporter(), fn ($m) => $m->where('user_id', $request->user()->id))
            ->when($q !== '', fn ($m) => $m->where('name', 'like', '%'.addcslashes($q, '%_\\').'%'))
            ->latest('id')->paginate(24)->withQueryString()->through(fn ($m) => $m->row());

        // The photo picker in forms asks for JSON
        return $request->wantsJson()
            ? response()->json($files)
            : Inertia::render('Admin/Media', ['files' => $files, 'q' => $q]);
    }

    /** Called with fetch by the upload button; answers with the new photo. */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,gif', 'max:15360', 'dimensions:max_width=12000,max_height=12000'],
        ], [
            'file.required' => 'ছবি বাছাই করুন।',
            'file.uploaded' => 'ছবিটি আপলোড হয়নি, হয়তো বেশি বড়।',
            'file.mimes' => 'শুধু JPG, PNG, WebP বা GIF ছবি দেওয়া যায়।',
            'file.max' => 'ছবি সর্বোচ্চ ১৫ MB হতে পারে।',
            'file.dimensions' => 'ছবিটি ঠিক নেই বা অনেক বেশি বড়।',
        ]);

        $file = $request->file('file');
        $extension = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'][$file->getMimeType()];
        $path = 'media/'.now()->format('Y/m').'/'.Str::lower(Str::random(20)).'.'.$extension;
        $data = $this->resized($file, $extension) ?? $file->getContent();
        Storage::disk('public')->put($path, $data);
        [$width, $height] = getimagesizefromstring($data) ?: [null, null];

        $media = Media::create([
            'path' => $path,
            'name' => mb_substr($file->getClientOriginalName(), 0, 150),
            'size' => strlen($data),
            'width' => $width,
            'height' => $height,
            'user_id' => $request->user()->id,
        ]);

        return response()->json($media->row());
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $media = Media::findOrFail($id);
        abort_if($request->user()->isReporter() && $media->user_id !== $request->user()->id, 403);
        if ($this->inUse($media->url())) {
            return back()->with('error', 'ছবিটি কোনো খবর, বিজ্ঞাপন বা সেটিংসে ব্যবহার হচ্ছে, তাই মোছা যায়নি।');
        }
        Storage::disk('public')->delete($media->path);
        $media->delete();

        return back()->with('success', 'ছবিটি মুছে ফেলা হয়েছে।');
    }

    private function inUse(string $url): bool
    {
        // Slashes are escaped in JSON columns, so look for the file name only
        $name = '%'.basename($url).'%';

        return Post::withTrashed()->where(fn ($q) => $q->where('image', $url)->orWhere('revision', 'like', $name))->exists()
            || Setting::where('value', 'like', $name)->exists()
            || User::where('photo', $url)->exists();
    }

    /**
     * Saves the photo again, at most 1600 px wide. That also removes hidden data
     * such as the place where it was taken. Null: keep the file as it is.
     */
    private function resized(UploadedFile $file, string $extension): ?string
    {
        // Animated GIF and WebP would lose their animation
        if (! function_exists('imagecreatefromstring') || $extension === 'gif') {
            return null;
        }
        $source = @imagecreatefromstring($file->getContent());
        if (! $source) {
            return null;
        }
        // Phones store the photo lying on its side with a note how to turn it
        if ($extension === 'jpg' && function_exists('exif_read_data')) {
            $angle = [3 => 180, 6 => -90, 8 => 90][@exif_read_data($file->getPathname())['Orientation'] ?? 0] ?? 0;
            $source = $angle ? imagerotate($source, $angle, 0) : $source;
        }
        $width = imagesx($source);
        if ($width > self::MAX_WIDTH) {
            $source = imagescale($source, self::MAX_WIDTH, (int) round(imagesy($source) * self::MAX_WIDTH / $width), IMG_BICUBIC);
        }
        if ($extension !== 'jpg') {
            imagepalettetotruecolor($source);
            imagealphablending($source, false);
            imagesavealpha($source, true);
        }
        ob_start();
        $ok = match ($extension) {
            'jpg' => imagejpeg($source, null, 84),
            'png' => imagepng($source, null, 8),
            'webp' => function_exists('imagewebp') && imagewebp($source, null, 84),
        };
        $data = ob_get_clean();

        return $ok && $data !== '' ? $data : null;
    }
}
