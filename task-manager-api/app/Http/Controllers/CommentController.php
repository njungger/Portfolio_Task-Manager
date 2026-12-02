<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\Task;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function store(Request $request, Task $task)
    {
        $this->authorize('view', $task); // hanya yang berhak atas task ini yang boleh berkomentar

        $validated = $request->validate(['content' => 'required|string']);
        $validated['user_id'] = $request->user()->id; // penulis dari token, bukan dari body

        $comment = $task->comments()->create($validated);

        return response()->json($comment, 201);
    }

    public function destroy(Comment $comment)
    {
        $this->authorize('delete', $comment);

        $comment->delete();

        return response()->json(null, 204);
    }
}
