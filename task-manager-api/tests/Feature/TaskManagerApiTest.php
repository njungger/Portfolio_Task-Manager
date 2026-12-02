<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Pola tiap test: Arrange (siapkan) -> Act (jalankan request) -> Assert (periksa).
 * Data dibuat lewat relasi, tanpa Factory/Seeder tambahan.
 */
class TaskManagerApiTest extends TestCase
{
    use RefreshDatabase;

    // ---------- Auth ----------

    public function test_user_can_register_and_receive_token(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Budi',
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
            'password_confirmation' => 'rahasia123',
        ]);

        $response->assertStatus(201)->assertJsonStructure(['user', 'token']);
        $this->assertDatabaseHas('users', ['email' => 'budi@example.com']);
    }

    public function test_register_fails_when_password_not_confirmed(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Budi',
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
        ])->assertStatus(422)->assertJsonValidationErrors('password');
    }

    public function test_login_with_wrong_password_returns_401(): void
    {
        $user = User::factory()->create(['password' => 'benar-benar-benar']);

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'salah'])
            ->assertStatus(401);
    }

    public function test_login_with_correct_password_returns_token(): void
    {
        $user = User::factory()->create(['password' => 'benar-benar-benar']);

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'benar-benar-benar'])
            ->assertStatus(200)
            ->assertJsonStructure(['token']);
    }

    public function test_guest_cannot_access_projects(): void
    {
        $this->getJson('/api/projects')->assertStatus(401);
    }

    public function test_logout_deletes_the_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('t')->plainTextToken;

        $this->withToken($token)->postJson('/api/logout')->assertNoContent();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    // ---------- Project ----------

    public function test_user_can_create_project(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')
            ->postJson('/api/projects', ['name' => 'Website']);

        $response->assertStatus(201)->assertJsonFragment(['name' => 'Website']);
        $this->assertDatabaseHas('projects', ['name' => 'Website', 'user_id' => $user->id]);
    }

    public function test_project_name_is_required(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/projects', ['name' => ''])
            ->assertStatus(422)
            ->assertJsonValidationErrors('name');
    }

    public function test_user_only_sees_own_projects(): void
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        $a->projects()->create(['name' => 'Rahasia user A']);
        $b->projects()->create(['name' => 'Milik user B']);

        $this->actingAs($b, 'sanctum')->getJson('/api/projects')
            ->assertStatus(200)
            ->assertJsonCount(1)
            ->assertJsonMissing(['name' => 'Rahasia user A']);
    }

    public function test_user_cannot_view_or_delete_other_users_project(): void
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        $project = $a->projects()->create(['name' => 'Milik A']);

        $this->actingAs($b, 'sanctum')->getJson("/api/projects/{$project->id}")->assertStatus(403);
        $this->actingAs($b, 'sanctum')->deleteJson("/api/projects/{$project->id}")->assertStatus(403);
        $this->assertDatabaseHas('projects', ['id' => $project->id]);
    }

    public function test_project_list_includes_tasks_count(): void
    {
        $user = User::factory()->create();
        $project = $user->projects()->create(['name' => 'P']);
        $project->tasks()->create(['title' => 'T1']);
        $project->tasks()->create(['title' => 'T2']);

        $this->actingAs($user, 'sanctum')->getJson('/api/projects')
            ->assertStatus(200)
            ->assertJsonFragment(['tasks_count' => 2]);
    }

    // ---------- Task ----------

    public function test_user_can_create_task_with_categories(): void
    {
        $user = User::factory()->create();
        $project = $user->projects()->create(['name' => 'P']);
        $cat = Category::create(['name' => 'Urgent']);

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/tasks', [
            'title' => 'Belajar test',
            'project_id' => $project->id,
            'category_ids' => [$cat->id],
            'due_date' => '2026-11-02',
        ]);

        $response->assertStatus(201)
            ->assertJsonFragment(['title' => 'Belajar test', 'status' => 'pending'])
            ->assertJsonFragment(['name' => 'Urgent']);
        $this->assertDatabaseHas('tasks', ['title' => 'Belajar test', 'project_id' => $project->id]);
        $this->assertDatabaseHas('category_task', ['category_id' => $cat->id]);
    }

    public function test_task_title_is_required(): void
    {
        $user = User::factory()->create();
        $project = $user->projects()->create(['name' => 'P']);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/tasks', ['title' => '', 'project_id' => $project->id])
            ->assertStatus(422)
            ->assertJsonValidationErrors('title');
    }

    public function test_user_cannot_create_task_in_other_users_project(): void
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        $project = $a->projects()->create(['name' => 'Milik A']);

        $this->actingAs($b, 'sanctum')
            ->postJson('/api/tasks', ['title' => 'Nyelundup', 'project_id' => $project->id])
            ->assertStatus(403);

        $this->assertDatabaseMissing('tasks', ['title' => 'Nyelundup']);
    }

    public function test_tasks_can_be_filtered_by_status_and_project(): void
    {
        $user = User::factory()->create();
        $project = $user->projects()->create(['name' => 'P']);
        $project->tasks()->create(['title' => 'Selesai satu', 'status' => 'done']);
        $project->tasks()->create(['title' => 'Masih menunggu', 'status' => 'pending']);

        $this->actingAs($user, 'sanctum')
            ->getJson("/api/tasks?project_id={$project->id}&status=done")
            ->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonFragment(['title' => 'Selesai satu'])
            ->assertJsonMissing(['title' => 'Masih menunggu']);
    }

    public function test_user_does_not_see_other_users_tasks(): void
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        $a->projects()->create(['name' => 'P'])->tasks()->create(['title' => 'Rahasia user A']);

        $this->actingAs($b, 'sanctum')->getJson('/api/tasks')
            ->assertStatus(200)
            ->assertJsonMissing(['title' => 'Rahasia user A']);
    }

    public function test_update_task_syncs_categories(): void
    {
        $user = User::factory()->create();
        $task = $user->projects()->create(['name' => 'P'])->tasks()->create(['title' => 'T']);
        $c1 = Category::create(['name' => 'A']);
        $c2 = Category::create(['name' => 'B']);
        $task->categories()->attach($c1->id);

        $this->actingAs($user, 'sanctum')
            ->putJson("/api/tasks/{$task->id}", ['title' => 'Baru', 'category_ids' => [$c2->id]])
            ->assertStatus(200);

        $this->assertDatabaseHas('tasks', ['id' => $task->id, 'title' => 'Baru']);
        $this->assertDatabaseMissing('category_task', ['task_id' => $task->id, 'category_id' => $c1->id]);
        $this->assertDatabaseHas('category_task', ['task_id' => $task->id, 'category_id' => $c2->id]);
    }

    public function test_empty_category_ids_detaches_all_categories(): void
    {
        $user = User::factory()->create();
        $task = $user->projects()->create(['name' => 'P'])->tasks()->create(['title' => 'T']);
        $task->categories()->attach(Category::create(['name' => 'A'])->id);

        $this->actingAs($user, 'sanctum')
            ->putJson("/api/tasks/{$task->id}", ['category_ids' => []])
            ->assertStatus(200);

        $this->assertDatabaseCount('category_task', 0);
    }

    public function test_user_cannot_update_or_delete_other_users_task(): void
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        $task = $a->projects()->create(['name' => 'P'])->tasks()->create(['title' => 'Milik A']);

        $this->actingAs($b, 'sanctum')->putJson("/api/tasks/{$task->id}", ['title' => 'x'])->assertStatus(403);
        $this->actingAs($b, 'sanctum')->deleteJson("/api/tasks/{$task->id}")->assertStatus(403);
        $this->assertDatabaseHas('tasks', ['id' => $task->id, 'title' => 'Milik A']);
    }

    public function test_deleting_project_deletes_its_tasks(): void
    {
        $user = User::factory()->create();
        $project = $user->projects()->create(['name' => 'P']);
        $project->tasks()->create(['title' => 'T']);

        $this->actingAs($user, 'sanctum')->deleteJson("/api/projects/{$project->id}")->assertNoContent();

        $this->assertDatabaseCount('tasks', 0);
    }

    // ---------- Category ----------

    public function test_category_name_must_be_unique(): void
    {
        $user = User::factory()->create();
        Category::create(['name' => 'Urgent']);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/categories', ['name' => 'Urgent'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('name');
    }

    public function test_category_can_keep_its_own_name_on_update(): void
    {
        $user = User::factory()->create();
        $cat = Category::create(['name' => 'Urgent']);

        $this->actingAs($user, 'sanctum')
            ->putJson("/api/categories/{$cat->id}", ['name' => 'Urgent'])
            ->assertStatus(200);
    }

    // ---------- Comment ----------

    public function test_comment_author_comes_from_token_not_body(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $task = $user->projects()->create(['name' => 'P'])->tasks()->create(['title' => 'T']);

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/tasks/{$task->id}/comments", ['content' => 'Halo', 'user_id' => $other->id])
            ->assertStatus(201);

        $this->assertDatabaseHas('comments', ['content' => 'Halo', 'user_id' => $user->id]);
    }

    public function test_user_cannot_delete_someone_elses_comment(): void
    {
        $author = User::factory()->create();
        $intruder = User::factory()->create();
        $task = $author->projects()->create(['name' => 'P'])->tasks()->create(['title' => 'T']);
        $comment = $task->comments()->create(['content' => 'x', 'user_id' => $author->id]);

        $this->actingAs($intruder, 'sanctum')
            ->deleteJson("/api/comments/{$comment->id}")
            ->assertStatus(403);
    }
}
