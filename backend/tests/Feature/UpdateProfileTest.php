<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UpdateProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_update_nickname(): void
    {
        $user = User::factory()->create([
            'nickname' => '기존닉네임',
            'profile_url' => '/storage/profiles/profile.jpg',
        ]);

        $response = $this->actingAs($user)->postJson('/api/update_profile', [
            'nickname' => '새닉네임',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('data.success', true)
            ->assertJsonPath('data.content.user.nickname', '새닉네임')
            ->assertJsonPath('data.content.user.profile_url', '/storage/profiles/profile.jpg');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'nickname' => '새닉네임',
            'profile_url' => '/storage/profiles/profile.jpg',
        ]);
    }

    public function test_nickname_update_preserves_default_profile_image(): void
    {
        $user = User::factory()->create([
            'profile_url' => null,
        ]);

        $response = $this->actingAs($user)->postJson('/api/update_profile', [
            'nickname' => '새닉네임',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('data.success', true)
            ->assertJsonPath('data.content.user.nickname', '새닉네임')
            ->assertJsonPath('data.content.user.profile_url', null)
            ->assertJsonPath('data.content.user.default_profile_url', url(config('app.default_profile_image_path')));

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'nickname' => '새닉네임',
            'profile_url' => null,
        ]);
    }

    public function test_guest_cannot_update_profile(): void
    {
        $this->postJson('/api/update_profile', [
            'nickname' => '새닉네임',
        ])->assertUnauthorized();
    }
}
