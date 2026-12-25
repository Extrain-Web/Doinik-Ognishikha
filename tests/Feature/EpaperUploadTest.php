<?php

namespace Tests\Feature;

use App\Models\EpaperEdition;
use App\Models\EpaperPage;
use App\Models\EpaperStory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class EpaperUploadTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        Storage::fake('public');
        config(['admin.email' => 'chief@example.test', 'admin.password' => 'chief-password']);
        $this->post('/admin/login', ['email' => 'chief@example.test', 'password' => 'chief-password']);
    }

    private function upload(int $number, ?string $date = null, int $w = 950, int $h = 1235, string $type = 'jpg')
    {
        return $this->post('/admin/epaper/pages', [
            'date' => $date ?? now()->toDateString(), 'number' => $number, 'file' => UploadedFile::fake()->image("Page-0$number.$type", $w, $h),
        ], ['Accept' => 'application/json']);
    }

    private function mark(EpaperPage $page, array $box = ['x' => 100, 'y' => 200, 'w' => 300, 'h' => 400]): EpaperStory
    {
        $this->post("/admin/epaper/pages/$page->id/stories", $box)->assertSessionHasNoErrors();

        return EpaperStory::latest('id')->first();
    }

    private function site(string $query = ''): array
    {
        return $this->get('/epaper'.$query)->assertOk()->viewData('page')['props'];
    }

    public function test_paper_is_public_only_after_publishing(): void
    {
        $this->upload(1)->assertOk();
        $this->upload(2, type: 'png')->assertOk();
        foreach (EpaperPage::all() as $page) {
            Storage::disk('public')->assertExists([$page->path, $page->thumb]);
            $this->assertStringEndsWith('.jpg', $page->path);
        }
        $this->assertFalse($this->site()['scanned']);
        $preview = $this->site('?preview=1');
        $this->assertTrue($preview['scanned'] && $preview['preview']);

        $this->post('/admin/epaper/publish', ['date' => now()->toDateString(), 'on' => true])->assertSessionHas('success');
        $site = $this->site();
        $this->assertTrue($site['scanned']);
        $this->assertSame(['প্রথম পাতা', 'শেষের পাতা'], array_column($site['pages'], 'label'));

        $this->post('/admin/epaper/publish', ['date' => now()->toDateString(), 'on' => false]);
        $this->assertFalse($this->site()['scanned']);
    }

    public function test_tomorrows_paper_waits_for_its_day(): void
    {
        $tomorrow = now()->addDay()->toDateString();
        $this->upload(1, $tomorrow)->assertOk();
        $this->post('/admin/epaper/publish', ['date' => $tomorrow, 'on' => true]);
        $this->assertFalse($this->site()['scanned']);
        $this->assertTrue($this->site("?date=$tomorrow&preview=1")['scanned']);
        $story = $this->mark(EpaperPage::first());

        $this->flushSession();
        $this->assertFalse($this->site("?date=$tomorrow&preview=1")['scanned']);
        $this->get("/epaper/story/$story->id.jpg")->assertNotFound();

        $this->travelTo(now()->addDay()->startOfDay()->addMinute());
        $this->assertTrue($this->site()['scanned']);
        $this->get("/epaper/story/$story->id.jpg")->assertOk()->assertHeader('Content-Type', 'image/jpeg');
        $this->get("/epaper?story=$story->id")->assertSee("/epaper/story/$story->id.jpg");
    }

    public function test_marks_stay_inside_the_page_and_follow_a_new_picture(): void
    {
        $this->upload(1);
        $page = EpaperPage::first();
        $story = $this->mark($page, ['x' => 900, 'y' => 200, 'w' => 500, 'h' => 5000]);
        $this->assertSame([900, 200, 50, 1035], array_values($story->only('x', 'y', 'w', 'h')));
        $this->put("/admin/epaper/stories/$story->id", ['x' => 100, 'y' => 200, 'w' => 300, 'h' => 400]);
        $this->put("/admin/epaper/stories/$story->id", ['title' => 'সীমান্তে ড্রোন']);

        $old = $page->path;
        $this->upload(1, w: 1900, h: 2470)->assertOk();
        $this->assertSame(1, EpaperPage::count());
        $this->assertSame([200, 400, 600, 800], array_values($story->fresh()->only('x', 'y', 'w', 'h')));
        $this->assertSame('সীমান্তে ড্রোন', $story->fresh()->title);
        Storage::disk('public')->assertMissing($old);
    }

    public function test_parts_are_joined_without_circles(): void
    {
        $this->upload(1);
        $this->upload(2);
        [$one, $two] = EpaperPage::orderBy('number')->get()->all();
        [$a, $b, $c] = [$this->mark($one), $this->mark($two), $this->mark($two)];
        $link = fn ($from, $side, $to) => $this->post("/admin/epaper/stories/$from->id/link", ['side' => $side, 'to' => $to?->id]);

        $link($a, 'next', $b)->assertSessionHas('success');
        $link($c, 'previous', $b)->assertSessionHas('success');
        $link($c, 'next', $a)->assertSessionHas('error');
        $link($a, 'next', $a)->assertSessionHas('error');
        $this->assertSame([$b->id, $c->id, null], [$a->fresh()->next_id, $b->fresh()->next_id, $c->fresh()->next_id]);

        // Without the middle part the others stay joined
        $this->delete("/admin/epaper/stories/$b->id");
        $this->assertSame($c->id, $a->fresh()->next_id);
        $link($c, 'previous', null);
        $this->assertNull($a->fresh()->next_id);

        $this->upload(1, now()->subDay()->toDateString());
        $other = $this->mark(EpaperPage::latest('id')->first());
        $link($a, 'next', $other)->assertSessionHasErrors('to');
    }

    public function test_page_numbers_swap_and_the_last_page_takes_the_edition_with_it(): void
    {
        $this->upload(1);
        $this->upload(2);
        [$one, $two] = EpaperPage::orderBy('number')->get()->all();
        $this->mark($one);
        $this->put("/admin/epaper/pages/$one->id", ['number' => 2, 'label' => 'খেলা'])->assertSessionHasNoErrors();
        $this->assertSame([2, 1], [$one->fresh()->number, $two->fresh()->number]);

        $this->delete("/admin/epaper/pages/$one->id");
        $this->delete("/admin/epaper/pages/$two->id");
        $this->assertSame([0, 0], [EpaperEdition::count(), EpaperStory::count()]);
        $this->assertSame([], Storage::disk('public')->allFiles('epaper'));
        $this->get('/admin/epaper')->assertOk();
    }

    public function test_only_the_printed_paper(): void
    {
        $this->post('/admin/epaper/only', ['on' => true]);
        $this->assertSame([], $this->site()['pages']);

        $days = [now()->subDays(5)->toDateString(), now()->subDays(2)->toDateString()];
        foreach ($days as $day) {
            $this->upload(1, $day);
            $this->post('/admin/epaper/publish', ['date' => $day, 'on' => true]);
        }
        $site = $this->site();
        $this->assertSame([$days[1], $days[0], null], [$site['date'], $site['previousDay'], $site['nextDay']]);

        $this->post('/admin/epaper/only', ['on' => false]);
        $this->assertFalse($this->site()['scanned']);
    }

    public function test_bad_files_and_other_people_are_refused(): void
    {
        $send = fn ($file) => $this->post('/admin/epaper/pages', ['date' => now()->toDateString(), 'number' => 1, 'file' => $file], ['Accept' => 'application/json']);
        $send(UploadedFile::fake()->create('page.jpg', 20, 'image/jpeg'))->assertStatus(422);
        $send(UploadedFile::fake()->createWithContent('page.php', '<?php echo 1;'))->assertStatus(422);
        $this->upload(1, now()->addDays(9)->toDateString())->assertStatus(422);
        $this->upload(1)->assertOk();
        $page = EpaperPage::first();

        foreach (['admin', 'reporter'] as $role) {
            $this->flushSession();
            User::create(['name' => $role, 'email' => "$role@example.test", 'password' => 'secret-123', 'role' => $role, 'active' => true]);
            $this->post('/admin/login', ['email' => "$role@example.test", 'password' => 'secret-123']);
            $this->get('/admin/epaper')->assertForbidden();
            $this->upload(2)->assertForbidden();
            $this->delete("/admin/epaper/pages/$page->id")->assertForbidden();
            $this->assertFalse($this->site('?preview=1')['scanned']);
        }
    }
}
