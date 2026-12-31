<?php

namespace Tests\Feature;

use App\Http\Controllers\PageController;
use App\Models\Category;
use App\Models\Notice;
use App\Models\Post;
use App\Models\User;
use App\Models\Visit;
use App\Support\NewsHtml;
use App\Support\SiteSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class NewsroomTest extends TestCase
{
    use RefreshDatabase;

    private const UA = 'Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile Safari/537.36';

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        config(['admin.email' => 'chief@example.test', 'admin.password' => 'chief-password']);
    }

    private function person(string $role, array $more = []): User
    {
        static $n = 0;
        $n++;

        return User::create([...['name' => "$role $n", 'email' => "$role$n@example.test", 'password' => 'secret-123', 'role' => $role, 'active' => true], ...$more]);
    }

    private function as(User|string $who): static
    {
        $this->flushSession();
        $this->post('/admin/login', $who === 'super'
            ? ['email' => 'chief@example.test', 'password' => 'chief-password']
            : ['email' => $who->email, 'password' => 'secret-123'])->assertRedirect('/admin');

        return $this;
    }

    private function story(array $more = []): array
    {
        return [...[
            'title' => 'পরীক্ষার খবর', 'body' => '<p>প্রথম অনুচ্ছেদ।</p>', 'category_id' => Category::where('slug', 'national')->value('id'),
            'tags' => ['এক'], 'action' => 'publish',
        ], ...$more];
    }

    private function stamp(int $id): string
    {
        return $this->get("/admin/approvals/$id")->assertOk()->viewData('page')['props']['post']['stamp'];
    }

    public function test_each_role_opens_only_its_own_pages(): void
    {
        $all = ['/admin', '/admin/posts', '/admin/posts/create', '/admin/media', '/admin/profile'];
        $admins = ['/admin/analytics', '/admin/categories', '/admin/tags', '/admin/staff', '/admin/messages'];
        $super = ['/admin/approvals', '/admin/breaking', '/admin/epaper', '/admin/ads', '/admin/pages', '/admin/settings'];
        $check = function ($ok, $refused) {
            foreach ($ok as $url) {
                $this->assertSame(200, $this->get($url)->status(), $url);
            }
            foreach ($refused as $url) {
                $this->assertSame(403, $this->get($url)->status(), $url);
            }
        };
        $this->as('super');
        $check([...$all, ...$admins, ...$super], []);
        $this->as($this->person('admin'));
        $check([...$all, ...$admins], $super);
        $this->as($this->person('reporter'));
        $check($all, [...$admins, ...$super]);
        $this->post('/admin/epaper/pick', [])->assertForbidden();
        $this->put('/admin/settings', ['tab' => 'general', 'name' => 'x'])->assertForbidden();
        $this->delete('/admin/posts/demo')->assertForbidden();
    }

    public function test_switched_off_person_is_out_at_once(): void
    {
        $reporter = $this->person('reporter');
        $this->as($reporter)->get('/admin')->assertOk();
        $reporter->update(['active' => false]);
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->post('/admin/login', ['email' => $reporter->email, 'password' => 'secret-123'])->assertSessionHasErrors('email');
    }

    public function test_reporters_news_is_public_only_after_approval(): void
    {
        $reporter = $this->person('reporter');
        $other = $this->person('reporter');
        // A reporter cannot use somebody else's name
        $this->as($reporter)->post('/admin/posts', $this->story(['reporter_id' => $other->id]))->assertSessionHasNoErrors();
        $post = Post::latest('id')->first();
        $this->assertSame(['pending', $reporter->id], [$post->status, $post->reporter_id]);
        $this->get("/news/$post->id")->assertOk(); // preview for the writer
        $this->post("/admin/approvals/$post->id/approve")->assertForbidden();

        $this->as($other)->get("/admin/posts/$post->id/edit")->assertNotFound();
        $this->get("/news/$post->id")->assertNotFound();
        $this->flushSession();
        $this->get("/news/$post->id")->assertNotFound();

        $this->as('super')->get('/admin')->assertInertia(fn ($p) => $p->where('admin.waiting', 1)->where('admin.unread', 1));
        $this->post("/admin/approvals/$post->id/approve", ['stamp' => $this->stamp($post->id)])->assertRedirect('/admin/approvals');
        $this->flushSession();
        $this->get("/news/$post->id")->assertOk()->assertSee('og:title', false);
        $this->assertSame('approved', Notice::where('user_id', $reporter->id)->value('type'));
        $this->as($reporter)->delete("/admin/posts/$post->id")->assertForbidden();
    }

    public function test_rejected_news_goes_back_with_the_reason(): void
    {
        $reporter = $this->person('reporter');
        $this->as($reporter)->post('/admin/posts', $this->story());
        $post = Post::latest('id')->first();
        $this->as('super');
        $stamp = $this->stamp($post->id);
        $this->post("/admin/approvals/$post->id/reject", ['stamp' => $stamp])->assertSessionHasErrors('note');
        $this->post("/admin/approvals/$post->id/reject", ['stamp' => $stamp, 'note' => 'সূত্র দিন']);
        $this->assertSame('rejected', $post->fresh()->status);
        $this->as($reporter)->get("/admin/posts/$post->id/edit")->assertInertia(fn ($p) => $p->where('post.review_note', 'সূত্র দিন'));
        $this->put("/admin/posts/$post->id", $this->story());
        $this->assertSame('pending', $post->fresh()->status);
    }

    public function test_edit_of_live_news_waits_and_the_old_text_stays(): void
    {
        $admin = $this->person('admin');
        $this->as('super')->post('/admin/posts', $this->story(['title' => 'পুরনো']));
        $post = Post::latest('id')->first();
        $this->assertSame('published', $post->status);

        $this->as($admin)->put("/admin/posts/$post->id", $this->story(['title' => 'নতুন', 'action' => 'draft']))->assertSessionHasNoErrors();
        $this->assertSame(['পুরনো', 'published', 'pending'], [$post->fresh()->title, $post->fresh()->status, $post->fresh()->revision_status]);
        $this->get("/admin/posts/$post->id/edit")->assertInertia(fn ($p) => $p->where('post.title', 'নতুন'));

        // Changed again after the super admin opened it: not approved unread
        $this->as('super');
        $stamp = $this->stamp($post->id);
        $post->fresh()->update(['revision' => [...$post->fresh()->revision, 'title' => 'আরও নতুন']]);
        $this->post("/admin/approvals/$post->id/approve", ['stamp' => $stamp])->assertSessionHas('error');
        $this->assertSame('পুরনো', $post->fresh()->title);
        $this->post("/admin/approvals/$post->id/approve", ['stamp' => $this->stamp($post->id)]);
        $this->assertSame(['আরও নতুন', null, 'published'], [$post->fresh()->title, $post->fresh()->revision_status, $post->fresh()->status]);
        $this->assertTrue($post->fresh()->published_at->equalTo($post->published_at));
    }

    public function test_scheduled_news_appears_by_itself(): void
    {
        $this->as('super')->post('/admin/posts', $this->story(['publish_at' => now()->addHours(2)->format('Y-m-d\TH:i')]));
        $post = Post::latest('id')->first();
        $this->assertSame('scheduled', $post->status);
        $this->flushSession();
        $this->get("/news/$post->id")->assertNotFound();
        $this->travel(3)->hours();
        $this->get("/news/$post->id")->assertOk();
    }

    public function test_drafts_may_be_short_but_news_needs_text_and_is_cleaned(): void
    {
        $this->as('super')->post('/admin/posts', $this->story(['body' => '<p><br></p>']))->assertSessionHasErrors('body');
        $this->post('/admin/posts', $this->story(['body' => '', 'action' => 'draft']))->assertSessionHasNoErrors();
        $this->post('/admin/posts', $this->story(['image' => 'javascript:alert(1)']))->assertSessionHasErrors('image');
        $this->assertSame('<p>ক<strong>খ</strong></p>', NewsHtml::clean('<p onclick="x()">ক<strong style="a">খ</strong><script>x</script></p><img src=x onerror=y>'));
        $this->assertStringNotContainsString('javascript', NewsHtml::clean('<a href="javascript:x()">ক</a>'));
    }

    public function test_staff_rules(): void
    {
        $admin = $this->person('admin');
        $new = ['name' => 'করিম', 'email' => 'Karim@example.test', 'password' => 'secret-123', 'role' => 'reporter', 'active' => true, 'district' => 'বগুড়া', 'beat' => 'কৃষি'];
        $this->as($admin)->post('/admin/staff', [...$new, 'role' => 'admin'])->assertSessionHasErrors('role');
        $this->post('/admin/staff', [...$new, 'email' => 'chief@example.test'])->assertSessionHasErrors('email');
        $this->post('/admin/staff', $new)->assertSessionHasNoErrors();
        $karim = User::where('email', 'karim@example.test')->first();
        $this->assertNotSame('secret-123', $karim->password);
        $this->get("/admin/staff/{$this->person('admin')->id}")->assertForbidden();
        $this->put('/admin/staff/'.$admin->id, $new)->assertForbidden();
        $super = User::superAdmin();
        $this->as('super')->put("/admin/staff/$super->id", $new)->assertForbidden();

        // Details changed without a password: the old one still works
        $this->as($admin)->put("/admin/staff/$karim->id", [...$new, 'password' => '', 'name' => 'করিম মিয়া'])->assertSessionHasNoErrors();
        $this->as($karim->fresh())->get('/admin')->assertInertia(fn ($p) => $p->component('Admin/Reporter')->where('self', true)->where('person.name', 'করিম মিয়া'));
        $this->get("/admin/staff/$admin->id")->assertForbidden();

        // Own password
        $this->put('/admin/profile', ['name' => 'করিম', 'current_password' => 'wrong', 'password' => 'another-123', 'password_confirmation' => 'another-123'])->assertSessionHasErrors('current_password');
        $this->put('/admin/profile', ['name' => 'করিম', 'current_password' => 'secret-123', 'password' => 'another-123', 'password_confirmation' => 'another-123'])->assertSessionHasNoErrors();
        $this->get('/admin')->assertOk();

        // With news the account is only switched off
        Post::latest('id')->first()->update(['reporter_id' => $karim->id]);
        $this->as('super')->delete("/admin/staff/$karim->id");
        $this->assertFalse($karim->fresh()->active);
    }

    public function test_readers_are_counted_once_and_per_reporter(): void
    {
        $reporter = $this->person('reporter');
        $post = Post::published()->latest('id')->first();
        $post->update(['reporter_id' => $reporter->id]);
        $before = $post->views;
        $hit = fn ($visitor, $agent = self::UA) => $this->withHeader('User-Agent', $agent)
            ->postJson('/hit', ['visitor' => str_repeat($visitor, 32), 'path' => "/news/$post->id", 'post' => $post->id, 'landing' => true, 'referrer' => 'https://m.facebook.com/x']);
        $id = $hit('a')->assertOk()->json('id');
        $hit('a');
        $hit('b');
        $hit('c', 'Googlebot/2.1')->assertJson(['id' => null]);
        $this->assertSame($before + 2, $post->fresh()->views);
        $this->postJson("/hit/$id", ['visitor' => str_repeat('a', 32), 'seconds' => 40])->assertNoContent();
        $this->postJson("/hit/$id", ['visitor' => str_repeat('b', 32), 'seconds' => 90])->assertNoContent();
        $this->assertSame(['seconds' => 40, 'source' => 'facebook', 'device' => 'mobile'], Visit::find($id)->only(['seconds', 'source', 'device']));

        $this->as('super')->get("/admin/staff/$reporter->id")->assertInertia(fn ($p) => $p->where('stats.posts', 1)->where('stats.views_range', 2)->where('best.id', $post->id));
        $hit('d')->assertJson(['id' => null]); // the newsroom itself
    }

    public function test_photos_are_resized_and_kept_while_used(): void
    {
        Storage::fake('public');
        $reporter = $this->person('reporter');
        $row = $this->as($reporter)->post('/admin/media', ['file' => UploadedFile::fake()->image('a.jpg', 3000, 1500)], ['Accept' => 'application/json'])->assertOk()->json();
        $path = substr($row['url'], strlen('/storage/'));
        Storage::disk('public')->assertExists($path);
        $this->assertSame(1600, getimagesizefromstring(Storage::disk('public')->get($path))[0]);
        $this->post('/admin/media', ['file' => UploadedFile::fake()->createWithContent('x.jpg', '<?php echo 1;')], ['Accept' => 'application/json'])->assertStatus(422);
        $this->post('/admin/media', ['file' => UploadedFile::fake()->createWithContent('x.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>')], ['Accept' => 'application/json'])->assertStatus(422);

        $this->post('/admin/posts', $this->story(['image' => $row['url']]))->assertSessionHasNoErrors();
        $this->as($this->person('reporter'))->delete("/admin/media/{$row['id']}")->assertForbidden();
        $this->as($reporter)->delete("/admin/media/{$row['id']}")->assertSessionHas('error');
        Post::where('image', $row['url'])->update(['image' => null]);
        $this->delete("/admin/media/{$row['id']}")->assertSessionHas('success');
        Storage::disk('public')->assertMissing($path);
    }

    public function test_settings_ads_pages_and_categories_reach_the_site(): void
    {
        $this->as('super');
        $this->put('/admin/settings', ['tab' => 'general', 'name' => 'পরীক্ষা বার্তা', 'tagline' => 'ক'])->assertSessionHasNoErrors();
        $this->put('/admin/settings', ['tab' => 'brand', 'theme' => ['primary' => '#0a6640'], 'logo' => ''])->assertSessionHasNoErrors();
        $this->put('/admin/settings', ['tab' => 'seo', 'seo' => ['google_analytics' => '"><script>']])->assertSessionHasErrors('seo.google_analytics');
        $this->put('/admin/settings', ['tab' => 'contact', 'contact' => ['phone' => '01700', 'email' => 'x']])->assertSessionHasErrors('contact.email');
        $this->get('/')->assertInertia(fn ($p) => $p->where('site.name', 'পরীক্ষা বার্তা')->where('site.theme.primary', '#0a6640')->where('site.theme.primary_dark', '#085233'));

        $ad = ['type' => 'rotate', 'images' => ['/a.jpg', '/b.jpg'], 'seconds' => 5, 'empty' => 'hide', 'url' => 'https://example.test'];
        $this->put('/admin/ads/home_top', [...$ad, 'images' => ['/a.jpg']])->assertSessionHasErrors('images');
        $this->put('/admin/ads/home_top', $ad)->assertSessionHasNoErrors();
        $this->assertSame([2, 5000, null], [count(SiteSettings::get('ads.home_top.images')), SiteSettings::get('ads.home_top.interval'), SiteSettings::get('ads.home_top.image')]);
        $this->put('/admin/ads/home_top', [...$ad, 'to' => now()->subDay()->toDateString()]);
        $this->assertFalse(SiteSettings::get('ads.home_top.active'));
        $this->put('/admin/ads/nothing', $ad)->assertNotFound();

        $this->put('/admin/pages/about', ['title' => 'আমরা', 'intro' => 'ক', 'sections' => [['heading' => 'খ', 'text' => "এক\n- দুই\n- তিন"]]])->assertSessionHasNoErrors();
        $this->get('/about')->assertInertia(fn ($p) => $p->where('page.title', 'আমরা'));
        $this->assertSame(['দুই', 'তিন'], PageController::content('about')['sections'][0]['list']);

        $this->post('/admin/categories', ['label' => 'কৃষি', 'slug' => 'krishi', 'menu' => 'main'])->assertSessionHasNoErrors();
        $this->post('/admin/categories', ['label' => 'কৃষি', 'slug' => 'krishi', 'menu' => 'main'])->assertSessionHasErrors('slug');
        $this->assertContains('/category/krishi', array_column(SiteSettings::get('menu'), 'url'));
        $this->get('/category/krishi')->assertOk();
        $this->delete('/admin/categories/'.Category::where('slug', 'national')->value('id'))->assertSessionHas('error');
        $this->delete('/admin/categories/'.Category::where('slug', 'krishi')->value('id'))->assertSessionHas('success');

        $this->put('/admin/tags', ['trending' => ['এক', 'দুই']]);
        $this->assertSame(['এক', 'দুই'], SiteSettings::get('trending'));
        $this->post('/admin/breaking', ['text' => 'জরুরি', 'for' => '1h'])->assertSessionHasNoErrors();
        $this->get('/')->assertInertia(fn ($p) => $p->where('breaking.0.text', 'জরুরি'));
        $this->travel(2)->hours();
        $this->get('/')->assertInertia(fn ($p) => $p->count('breaking', 0));
    }

    public function test_lead_and_breaking_buttons(): void
    {
        $lead = fn () => $this->get('/')->viewData('page')['props']['lead']['main']['id'];
        $line = fn () => array_column($this->get('/')->viewData('page')['props']['breaking'], 'url');
        $this->as('super');
        $this->post('/admin/posts', $this->story(['is_lead' => true]));
        $new = Post::latest('id')->first();
        $this->assertSame($new->id, $lead());
        $this->assertSame(1, Post::where('is_lead', true)->count());

        // An older story takes the top, also with an edit waiting
        $old = Post::published()->where('published_at', '<', now()->subDay())->first() ?? tap(Post::where('id', '!=', $new->id)->first())->update(['published_at' => now()->subDays(3)]);
        $old->update(['revision' => ['is_lead' => false], 'revision_status' => 'pending']);
        $this->post("/admin/posts/$old->id/place", ['place' => 'lead', 'on' => true])->assertSessionHas('success');
        $this->assertSame($old->id, $lead());
        $this->assertFalse($new->fresh()->is_lead);
        $this->assertTrue($old->fresh()->revision['is_lead']);

        $this->post("/admin/posts/$old->id/place", ['place' => 'breaking', 'on' => true]);
        $this->assertContains("/news/$old->id", $line());
        $this->travel(25)->hours();
        $this->assertNotContains("/news/$old->id", $line());
        $this->post("/admin/posts/$old->id/place", ['place' => 'breaking', 'on' => true]);
        $this->assertContains("/news/$old->id", $line());
        $this->post("/admin/posts/$old->id/place", ['place' => 'breaking', 'on' => false]);
        $this->assertNotContains("/news/$old->id", $line());

        // A scheduled lead leaves the present one until its time
        $this->post('/admin/posts', $this->story(['is_lead' => true, 'publish_at' => now()->addHour()->format('Y-m-d\\TH:i')]));
        $this->assertSame($old->id, $lead());
        $this->travel(2)->hours();
        $this->assertSame(Post::latest('id')->value('id'), $lead());

        $this->as($this->person('admin'))->post("/admin/posts/$old->id/place", ['place' => 'lead', 'on' => true])->assertForbidden();
    }

    public function test_epaper_story_can_be_placed_by_hand(): void
    {
        $this->as('super');
        $page = fn () => $this->get('/admin/epaper')->viewData('page')['props']['pages'][0];
        $last = Post::published()->orderBy('published_at')->first();
        $this->post('/admin/epaper/pick', ['date' => now()->toDateString(), 'page' => 1, 'region' => 0, 'post_id' => $last->id])->assertSessionHasNoErrors();
        $this->assertSame($last->id, $page()['regions'][0]['article']['id']);
        $this->post('/admin/epaper/pick', ['date' => now()->toDateString(), 'page' => 1, 'region' => 0, 'post_id' => null]);
        $this->assertNotSame($last->id, $page()['regions'][0]['article']['id']);
    }

    public function test_site_works_without_any_news(): void
    {
        $this->as('super')->delete('/admin/posts/demo')->assertRedirect('/admin/posts');
        $this->assertSame(0, Post::count());
        foreach (['/', '/category/latest', '/category/national', '/category/dhaka', '/epaper', '/archive', '/search?q=ক', '/admin', '/admin/analytics', '/admin/epaper', '/admin/posts'] as $url) {
            $this->assertSame(200, $this->get($url)->status(), $url);
        }
    }

    public function test_news_card_page_offers_a_reporter_only_their_own_news(): void
    {
        $this->get('/admin/news-cards')->assertRedirect('/admin/login');
        $reporter = $this->person('reporter');
        $this->as($reporter)->post('/admin/posts', $this->story())->assertSessionHasNoErrors();
        $own = Post::where('reporter_id', $reporter->id)->value('id');

        $this->as($reporter)->get('/admin/news-cards')->assertOk()->assertInertia(fn ($page) => $page
            ->component('Admin/NewsCards')->has('posts.data', 1)->where('posts.data.0.id', $own)->has('posts.data.0.date'));
        $this->get('/admin/news-cards?q=zzzz')->assertInertia(fn ($page) => $page->has('posts.data', 0));
    }

    public function test_logo_follows_the_domain_of_the_visit(): void
    {
        config(['site.logo' => 'images/logo.svg']);
        foreach (['http://one.test', 'http://www.two.test'] as $domain) {
            $this->get("$domain/")->assertInertia(fn ($page) => $page->where('site.logo', "$domain/images/logo.svg"));
        }
    }

    public function test_one_person_at_a_time_edits_a_story(): void
    {
        [$first, $second] = [$this->person('admin'), $this->person('admin')];
        $this->as($first)->post('/admin/posts', $this->story(['action' => 'draft']));
        $id = Post::latest('id')->value('id');
        $form = fn () => $this->get("/admin/posts/$id/edit")->assertOk()->viewData('page')['props'];
        $old = $form();
        $this->assertNull($old['editing']);

        // Open at the first person: the second sees who, and cannot save
        $this->as($second);
        $this->assertSame($first->name, $form()['editing']);
        $this->put("/admin/posts/$id", $this->story(['title' => 'দ্বিতীয়', 'action' => 'draft']))->assertSessionHasErrors('title');
        $this->delete("/admin/posts/$id/editing")->assertNoContent();
        $this->assertSame($first->name, $form()['editing']);

        // The list says so too, and it cannot be deleted
        $row = collect($this->get('/admin/posts')->inertiaProps('posts.data'))->firstWhere('id', $id);
        $this->assertSame($first->name, $row['editing']);
        $this->delete("/admin/posts/$id");
        $this->assertNotNull(Post::find($id));

        // Only the super admin can take it over
        $this->post("/admin/posts/$id/editing")->assertForbidden();
        $this->as('super')->post("/admin/posts/$id/editing")->assertRedirect();
        $this->as($first)->put("/admin/posts/$id", $this->story(['title' => 'প্রথম', 'action' => 'draft']))->assertSessionHasErrors('title');
        $this->as('super')->delete("/admin/posts/$id/editing");

        // The first one is done: now the second one has it
        $this->as($second);
        $this->assertNull($form()['editing']);
        $this->put("/admin/posts/$id", $this->story(['title' => 'দ্বিতীয়', 'action' => 'draft', 'stamp' => $form()['post']['stamp']]))->assertSessionHasNoErrors();
        $this->as($first);
        $this->assertSame($second->name, $form()['editing']);

        // The second one leaves. The first one's old form must not overwrite the new text
        $this->as($second)->delete("/admin/posts/$id/editing");
        $this->as($first)->put("/admin/posts/$id", $this->story(['title' => 'পুরোনো', 'action' => 'draft', 'stamp' => $old['post']['stamp']]))->assertSessionHasErrors('title');
        $this->assertSame('দ্বিতীয়', Post::find($id)->title);
        $this->put("/admin/posts/$id", $this->story(['title' => 'নতুন', 'action' => 'draft', 'stamp' => $form()['post']['stamp']]))->assertSessionHasNoErrors();

        // A reporter cannot touch the lock of someone else's story
        $this->as($this->person('reporter'))->post("/admin/posts/$id/editing")->assertForbidden();
        $this->delete("/admin/posts/$id/editing")->assertNotFound();
    }

    public function test_one_story_can_be_in_several_categories(): void
    {
        $id = Category::pluck('id', 'slug');
        $extra = [$id['sports'], $id['economy'], $id['national'], 99999];
        $this->as('super')->post('/admin/posts', $this->story(['title' => 'অনেক ক্যাটাগরির খবর', 'more_categories' => $extra, 'is_lead' => true]))->assertSessionHasNoErrors();
        $post = Post::where('title', 'অনেক ক্যাটাগরির খবর')->sole();
        // The main category and unknown ones are left out
        $this->assertEqualsCanonicalizing([$id['sports'], $id['economy']], $post->more_categories);

        $on = fn ($slug) => collect($this->get("/category/$slug")->assertOk()->inertiaProps('items'))->pluck('id')->contains($post->id);
        $this->assertTrue($on('national') && $on('sports') && $on('economy'));
        $this->assertFalse($on('politics'));
        $this->assertCount(3, $this->get("/news/$post->id")->inertiaProps('article.categories'));
        $this->assertContains($post->id, collect($this->get('/admin/posts?category='.$id['sports'])->inertiaProps('posts.data'))->pluck('id'));
        $this->get('/admin/categories')->assertOk();

        // On the homepage it is in the block of each category, although it is at the top too
        $home = $this->get('/')->inertiaProps();
        $this->assertSame($post->id, $home['lead']['main']['id']);
        foreach (['national', 'sports', 'economy'] as $slug) {
            $this->assertContains($post->id, collect($home['blocks'][$slug]['items'])->pluck('id'), $slug);
        }

        // A deleted category disappears from the story
        $new = Category::create(['label' => 'নতুন', 'slug' => 'notun', 'menu' => 'none', 'position' => 99]);
        $post->update(['more_categories' => [$id['sports'], $new->id]]);
        $this->delete("/admin/categories/$new->id");
        $this->assertSame([$id['sports']], $post->fresh()->more_categories);
    }

    public function test_news_page_shows_the_sub_heading_and_summary(): void
    {
        $this->as('super')->post('/admin/posts', $this->story(['kicker' => 'উপরের লেখা', 'excerpt' => 'মূল কথা']));
        $article = $this->get('/news/'.Post::latest('id')->value('id'))->assertOk()->viewData('page')['props']['article'];
        $this->assertSame(['উপরের লেখা', 'মূল কথা'], [$article['kicker'], $article['lead']]);
    }
}
