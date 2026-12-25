<?php

namespace App\Support;

use App\Models\EpaperPage;
use App\Models\EpaperStory;
use GdImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/** Picture work for the uploaded e-paper. */
class PageScan
{
    /** Small print stays readable, and a page stays around 1 MB. */
    private const MAX_WIDTH = 2400;

    private const THUMB_WIDTH = 360;

    /** Stores the page and its small picture. Gives path, thumb, width and height. */
    public static function store(UploadedFile $file, string $date): array
    {
        // An opened page takes about 4 bytes per pixel
        ini_set('memory_limit', '512M');
        $bytes = $file->getContent();
        $info = @getimagesizefromstring($bytes) ?: [];
        $image = @imagecreatefromstring($bytes);
        if (! $image) {
            throw ValidationException::withMessages(['file' => 'ছবিটি খোলা যায়নি। পাতাটা JPG করে আবার দিন।']);
        }

        // Kept as it is when it is a normal RGB JPEG. Print programs often save CMYK, which browsers show badly.
        $fine = ($info['mime'] ?? '') === 'image/jpeg' && ($info['channels'] ?? 0) === 3
            && imagesx($image) <= self::MAX_WIDTH && strlen($bytes) <= 4 * 1024 * 1024;
        if (! $fine) {
            $image = self::onWhite($image, min(self::MAX_WIDTH, imagesx($image)));
            $bytes = self::jpeg($image, 86);
        }

        $base = 'epaper/'.str_replace('-', '/', $date).'/'.Str::lower(Str::random(20));
        Storage::disk('public')->put("$base.jpg", $bytes);
        Storage::disk('public')->put("$base-s.jpg", self::jpeg(self::onWhite($image, self::THUMB_WIDTH), 80));

        return ['path' => "$base.jpg", 'thumb' => "$base-s.jpg", 'width' => imagesx($image), 'height' => imagesy($image)];
    }

    /** The marked part of a page as a JPEG (picture for a shared link). */
    public static function crop(EpaperPage $page, EpaperStory $story): ?string
    {
        $image = @imagecreatefromstring((string) Storage::disk('public')->get($page->path));
        $part = $image ? imagecrop($image, ['x' => $story->x, 'y' => $story->y, 'width' => $story->w, 'height' => $story->h]) : false;

        return $part ? self::jpeg($part, 84) : null;
    }

    private static function onWhite(GdImage $image, int $width): GdImage
    {
        $height = max(1, (int) round(imagesy($image) * $width / imagesx($image)));
        $new = imagecreatetruecolor($width, $height);
        imagefill($new, 0, 0, imagecolorallocate($new, 255, 255, 255));
        imagecopyresampled($new, $image, 0, 0, 0, 0, $width, $height, imagesx($image), imagesy($image));

        return $new;
    }

    private static function jpeg(GdImage $image, int $quality): string
    {
        ob_start();
        imagejpeg($image, null, $quality);

        return (string) ob_get_clean();
    }
}
