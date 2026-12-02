<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Database\Seeder;

class TaskManagerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = Category::factory(5)->create();

        Project::factory(5)
            ->has(Task::factory()->count(8))
            ->create()
            ->each(function ($project) use ($categories) {
                $project->tasks->each(function ($task) use ($categories) {
                    $task->categories()->attach(
                        $categories->random(rand(1, 3))->pluck('id')
                    );
                });
            });
    }
}
