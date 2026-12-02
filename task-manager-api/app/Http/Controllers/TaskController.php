<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        // Task tidak punya user_id -> kepemilikan lewat project
        $query = Task::query()
            ->whereHas('project', fn ($q) => $q->where('user_id', $request->user()->id))
            ->with(['project:id,name', 'categories:id,name']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('project_id')) {
            $query->where('project_id', $request->project_id);
        }
        if ($request->filled('category_id')) {
            $query->whereHas('categories', fn ($q) => $q->where('categories.id', $request->category_id));
        }
        if ($request->filled('search')) {
            $query->where('title', 'like', '%'.$request->search.'%');
        }

        // paginate() terakhir. 50 per halaman karena frontend belum punya tombol halaman.
        return response()->json($query->latest('id')->paginate(50), 200);
    }

    public function store(Request $request)
    {
        // 1. VALIDASI
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'sometimes|in:pending,in_progress,done', // kosong -> default DB 'pending'
            'due_date' => 'nullable|date',
            'project_id' => 'required|exists:projects,id', // hanya cek ADA, bukan milik siapa
            'category_ids' => 'nullable|array',
            'category_ids.*' => 'exists:categories,id',
        ]);

        // 2. CEK KEPEMILIKAN project induk (cegah menaruh task di project orang lain)
        $project = Project::findOrFail($validated['project_id']);
        $this->authorize('update', $project);

        // 3. SIMPAN ke 2 tabel -> satu transaction (tasks + pivot)
        $task = DB::transaction(function () use ($validated, $project) {
            $task = $project->tasks()->create(
                collect($validated)->except(['project_id', 'category_ids'])->all()
            );

            if (! empty($validated['category_ids'])) {
                $task->categories()->attach($validated['category_ids']);
            }

            return $task;
        });

        // fresh() = ambil ulang dari DB, agar nilai default (status 'pending') ikut tampil
        return response()->json($task->fresh('categories'), 201);
    }

    public function show(Task $task)
    {
        $this->authorize('view', $task);

        return response()->json($task->load(['project', 'categories', 'comments']), 200);
    }

    public function update(Request $request, Task $task)
    {
        $this->authorize('update', $task);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'sometimes|in:pending,in_progress,done',
            'due_date' => 'nullable|date',
            'category_ids' => 'sometimes|array',
            'category_ids.*' => 'exists:categories,id',
        ]);

        DB::transaction(function () use ($task, $validated) {
            $task->update(collect($validated)->except('category_ids')->all());

            // array_key_exists (bukan empty): [] berarti "lepas semua kategori"
            if (array_key_exists('category_ids', $validated)) {
                $task->categories()->sync($validated['category_ids']);
            }
        });

        return response()->json($task->fresh('categories'), 200);
    }

    public function destroy(Task $task)
    {
        $this->authorize('delete', $task);

        $task->delete();

        return response()->json(null, 204);
    }
}
