<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProjectController extends Controller
{
    // public function indexSlow()
    // {
    //     $projects = Project::all(); // tanpa eager loading

    //     $result = $projects->map(function ($project) {
    //         return [
    //             'name' => $project->name,
    //             'task_count' => $project->tasks->count(), // ini yang bermasalah
    //         ];
    //     });

    //     return response()->json($result);
    // }
    // public function indexFast()
    // {
    //     $projects = Project::with('tasks')->get(); // eager loading!

    //     $result = $projects->map(function ($project) {
    //         return [
    //             'name' => $project->name,
    //             'task_count' => $project->tasks->count(),
    //         ];
    //     });

    //     return response()->json($result);
    // }
    public function moveAllTasks(Request $request, Project $fromProject)
    {
        $request->validate([
            'to_project_id' => 'required|exists:projects,id',
        ]);

        DB::transaction(function () use ($fromProject, $request) {
            $fromProject->tasks()->update([
                'project_id' => $request->to_project_id,
                'status' => 'pending',
            ]);

            // simulasi: bayangkan ada operasi lain di sini, misal update counter,
            // kirim notifikasi, dll — kalau salah satu gagal, semua di-rollback otomatis
        });

        return response()->json(['message' => 'Semua task berhasil dipindahkan']);
    }

    public function index(Request $request)
    {
        $projects = $request->user()->projects()->withCount('tasks')->get();

        return ProjectResource::collection($projects);
    }

    public function show(Project $project)
    {
        $this->authorize('view', $project);

        return new ProjectResource($project->load('tasks'));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $project = $request->user()->projects()->create($validated);

        return new ProjectResource($project);
    }

    public function update(Request $request, Project $project)
    {
        $this->authorize('update', $project);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $project->update($validated);

        return new ProjectResource($project);
    }

    public function destroy(Project $project)
    {
        $this->authorize('delete', $project);

        $project->delete();

        return response()->json(null, 204);
    }
}
