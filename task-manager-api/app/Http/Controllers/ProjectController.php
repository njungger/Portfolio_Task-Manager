<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index(Request $request)
    {
        // Mulai dari relasi milik user -> otomatis hanya project miliknya
        $projects = $request->user()
            ->projects()
            ->withCount('tasks') // menambah kolom tasks_count
            ->latest()
            ->get();

        return response()->json($projects, 200);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        // user_id terisi otomatis dari relasi, bukan dari body request
        $project = $request->user()->projects()->create($validated);

        return response()->json($project, 201);
    }

    public function show(Project $project)
    {
        $this->authorize('view', $project);

        return response()->json($project->load('tasks'), 200);
    }

    public function update(Request $request, Project $project)
    {
        $this->authorize('update', $project);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $project->update($validated);

        return response()->json($project, 200);
    }

    public function destroy(Project $project)
    {
        $this->authorize('delete', $project);

        $project->delete(); // task ikut terhapus (cascadeOnDelete di migration)

        return response()->json(null, 204);
    }
}
