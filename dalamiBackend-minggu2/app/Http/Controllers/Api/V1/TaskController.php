<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Task::query()
            ->whereHas('project', function ($q) use ($request) {
                $q->where('user_id', $request->user()->id);
            });

        // FILTERING
        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('project_id')) {
            $query->where('project_id', $request->query('project_id'));
        }

        // SORTING
        $sortBy = $request->query('sort_by', 'created_at'); // default kalau tidak diisi
        $sortDirection = $request->query('sort_direction', 'desc');
        $allowedSorts = ['created_at', 'title', 'status'];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDirection);
        }

        // PAGINATION
        $tasks = $query->paginate(10);

        return TaskResource::collection($tasks);
    }

    public function store(StoreTaskRequest $request)
    {
        // $validated = $request->validate([
        //     'title' => 'required|string|max:255',
        //     'description' => 'nullable|string',
        //     'status' => 'in:pending,in_progress,done',
        // ]);

        // $todo = Task::create($validated);
        $task = Task::create($request->validated());

        return response()->json($task, 201);

        return response()->json($task, 201); // 201 = created, bukan 200
    }

    public function show(Task $task)
    {
        // perhatikan: $task d  sini otomatis diambilkan dari {task} di URL
        // ini route model binding — kalau ID tidak ketemu, Laravel otomatis return 404
        return response()->json($task, 200);
    }

    public function update(UpdateTaskRequest $request, Task $task)
    {
        // $validated = $request->validate([
        //     'title' => 'sometimes|required|string|max:255',
        //     'description' => 'nullable|string',
        //     'status' => 'in:pending,in_progress,done',
        // ]);

        // $todo->update($validated);
        $task->update($request->validated());

        return response()->json($task, 200);
    }

    public function destroy(Task $task)
    {
        $task->delete();

        return response()->json(null, 204); // 204 = berhasil, tanpa konten dikembalikan
    }
}
