<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Str;

/** A person in the newsroom: super_admin (one, from .env), admin or reporter. */
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory;

    public const ROLES = ['super_admin' => 'সুপার অ্যাডমিন', 'admin' => 'অ্যাডমিন', 'reporter' => 'রিপোর্টার'];

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'active' => 'boolean',
            'joined_at' => 'date',
            'last_login_at' => 'datetime',
        ];
    }

    /**
     * The super admin logs in with ADMIN_EMAIL / ADMIN_PASSWORD from .env. This row
     * only gives that person an id, a name and notifications; its password is never used.
     */
    public static function superAdmin(): self
    {
        $email = (string) config('admin.email');
        $user = self::firstOrCreate(['role' => 'super_admin'], [
            'name' => ucfirst(strstr($email, '@', true) ?: 'Admin'),
            'email' => $email,
            'password' => Str::random(40),
        ]);
        if ($user->email !== $email) {
            $user->update(['email' => $email]);
        }

        return $user;
    }

    public function isSuper(): bool
    {
        return $this->role === 'super_admin';
    }

    public function isReporter(): bool
    {
        return $this->role === 'reporter';
    }

    /** News under this person's name. */
    public function bylines(): HasMany
    {
        return $this->hasMany(Post::class, 'reporter_id');
    }

    public function roleLabel(): string
    {
        return self::ROLES[$this->role] ?? $this->role;
    }
}
