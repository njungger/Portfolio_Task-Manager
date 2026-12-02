<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjecthTest extends TestCase
{
    /**
     * A basic feature test example.
     */
    use RefreshDatabase;

    public function test_user_yang_login_bisa_membuat_project(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/v1/projects', [
            'name' => 'Website Toko Online',
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('projects', [
            'name' => 'Website Toko Online',
            'user_id' => $user->id,
        ]);
    }

    public function test_user_tidak_bisa_akses_endpoint_tanpa_login(): void
    {
        $response = $this->postJson('/api/v1/projects', [
            'name' => 'Website Toko Online',
        ]);

        $response->assertStatus(401);
    }

    public function test_user_tidak_bisa_update_project_milik_user_lain(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $project = Project::factory()->create(['user_id' => $userA->id]);

        $response = $this->actingAs($userB, 'sanctum')
            ->putJson("/api/v1/projects/{$project->id}", [
                'name' => 'Nama Diubah Paksa',
            ]);

        $response->assertStatus(403);
        $this->assertDatabaseMissing('projects', ['name' => 'Nama Diubah Paksa']);
    }

    public function test_user_hanya_melihat_project_miliknya_sendiri(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        Project::factory()->count(3)->create(['user_id' => $userA->id]);
        Project::factory()->count(2)->create(['user_id' => $userB->id]);

        $response = $this->actingAs($userA, 'sanctum')->getJson('/api/v1/projects');

        $response->assertStatus(200)
            ->assertJsonCount(3, 'data');
    }
}
