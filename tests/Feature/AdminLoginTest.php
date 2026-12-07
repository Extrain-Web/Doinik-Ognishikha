<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminLoginTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        config(['admin.email' => 'editor@example.test', 'admin.password' => 'right-password']);
    }

    public function test_guest_and_old_demo_session_are_sent_to_login(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->withSession(['admin' => ['name' => 'X', 'email' => 'x@example.test']])
            ->get('/admin/messages')->assertRedirect('/admin/login')->assertSessionMissing('admin');
    }

    public function test_wrong_details_are_refused(): void
    {
        $this->post('/admin/login', ['email' => 'editor@example.test', 'password' => 'wrong'])->assertSessionHasErrors('email');
        $this->post('/admin/login', ['email' => 'other@example.test', 'password' => 'right-password'])->assertSessionHasErrors('email');
        $this->get('/admin')->assertRedirect('/admin/login');
    }

    public function test_right_details_open_the_panel_until_the_password_changes(): void
    {
        $this->post('/admin/login', ['email' => 'Editor@example.test', 'password' => 'right-password'])->assertRedirect('/admin');
        $this->get('/admin')->assertOk();
        config(['admin.password' => 'new-password']);
        $this->get('/admin')->assertRedirect('/admin/login');
    }

    public function test_nobody_can_log_in_when_no_password_is_set(): void
    {
        config(['admin.email' => null, 'admin.password' => null]);
        $this->post('/admin/login', ['email' => 'a@example.test', 'password' => 'x'])->assertSessionHasErrors('email');
    }

    public function test_epaper_has_full_unique_stories(): void
    {
        $this->get('/epaper')->assertOk()->assertInertia(function ($page) {
            $articles = collect($page->toArray()['props']['pages'])->flatMap(fn ($p) => $p['regions'])->pluck('article');
            $this->assertCount($articles->count(), $articles->pluck('id')->unique());
            $this->assertTrue($articles->every(fn ($a) => count($a['body']) >= 5));
        });
    }
}
