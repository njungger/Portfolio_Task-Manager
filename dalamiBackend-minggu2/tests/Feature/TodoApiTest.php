<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TodoApiTest extends TestCase
{
    use RefreshDatabase;

    // public function test_store_returns_created_and_persists_pending_status(): void
    // {
    //     $response = $this->postJson('/api/todos', [
    //         'title' => 'Belajar Laravel',
    //         'description' => 'asik',
    //         'status' => 'pending',
    //     ]);

    //     $response->assertCreated();
    //     $this->assertDatabaseHas('todos', [
    //         'title' => 'Belajar Laravel',
    //         'status' => 'pending',
    //     ]);
    // }

    // public function test_store_returns_created_and_persists_completed_status(): void
    // {
    //     $response = $this->postJson('/api/todos', [
    //         'title' => 'Belajar Laravel',
    //         'description' => 'asik',
    //         'status' => 'completed',
    //     ]);

    //     $response->assertCreated();
    //     $this->assertDatabaseHas('todos', [
    //         'title' => 'Belajar Laravel',
    //         'status' => 'completed',
    //     ]);
    // }
}
