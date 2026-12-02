<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    /**
     * A basic feature test example.
     */
    use RefreshDatabase;

    public function test_user_bisa_register_dengan_data_valid(): void
    {
        $response = $this->postJson('/api/v1/register', [
            'name' => 'Budi',
            'email' => 'budi@test.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['user', 'access_token', 'token_type']);

        $this->assertDatabaseHas('users', ['email' => 'budi@test.com']);
    }

    public function test_register_gagal_kalau_email_sudah_terdaftar(): void
    {
        User::factory()->create(['email' => 'budi@test.com']);

        $response = $this->postJson('/api/v1/register', [
            'name' => 'Budi Lain',
            'email' => 'budi@test.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_user_bisa_login_dengan_kredensial_benar(): void
    {
        User::factory()->create([
            'email' => 'budi@test.com',
            'password' => bcrypt('password123'),
        ]);

        $response = $this->postJson('/api/v1/login', [
            'email' => 'budi@test.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure(['access_token']);
    }

    public function test_login_gagal_dengan_password_salah(): void
    {
        User::factory()->create([
            'email' => 'budi@test.com',
            'password' => bcrypt('password123'),
        ]);

        $response = $this->postJson('/api/v1/login', [
            'email' => 'budi@test.com',
            'password' => 'password_salah',
        ]);

        $response->assertStatus(401);
    }
}
