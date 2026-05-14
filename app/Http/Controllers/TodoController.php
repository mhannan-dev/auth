<?php

namespace App\Http\Controllers;

use App\Domain\Todos\Services\TodoService;
use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Http\Requests\Todos\StoreTodoRequest;
use App\Http\Requests\Todos\UpdateTodoRequest;
use App\Http\Resources\Inertia\Todos\TodoResource;
use App\Models\Todo;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TodoController extends Controller
{
    use AuthorizesAclAccess;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request, TodoService $todoService)
    {
        $this->ensurePermission($request, 'view_todo');

        return Inertia::render('Todo/Index', [
            'todos' => TodoResource::collection($todoService->index()),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request)
    {
        $this->ensurePermission($request, 'create_todo');

        return Inertia::render('Todo/Create', [
            'todo' => [
                'id' => null,
                'name' => '',
                'slug' => '',
                'date' => '',
            ],
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTodoRequest $request, TodoService $todoService)
    {
        $this->ensurePermission($request, 'create_todo');

        $todo = $todoService->store([
            'name' => $request->string('name')->toString(),
            'slug' => $request->filled('slug') ? $request->string('slug')->toString() : null,
            'date' => $request->input('date'),
        ]);

        return to_route('todos.edit', $todo->id)
            ->with('status', "Todo {$todo->name} created.");
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, Todo $todo)
    {
        $this->ensurePermission($request, 'view_todo');

        return Inertia::render('Todo/Show', [
            'todo' => TodoResource::make($todo),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, Todo $todo)
    {
        $this->ensurePermission($request, 'update_todo');

        return Inertia::render('Todo/Edit', [
            'todo' => TodoResource::make($todo),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTodoRequest $request, Todo $todo, TodoService $todoService)
    {
        $this->ensurePermission($request, 'update_todo');

        $updated = $todoService->update($todo, [
            'name' => $request->string('name')->toString(),
            'slug' => $request->filled('slug') ? $request->string('slug')->toString() : null,
            'date' => $request->input('date'),
        ]);

        return to_route('todos.index')
            ->with('status', "Todo {$updated->name} updated.");
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Todo $todo, TodoService $todoService)
    {
        $this->ensurePermission($request, 'delete_todo');

        $todoService->delete($todo);

        return to_route('todos.index')
            ->with('status', 'Todo deleted.');
    }

    public function destroyMany(Request $request, TodoService $todoService)
    {
        $this->ensurePermission($request, 'delete_todo');

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', Rule::exists('todos', 'id')],
        ]);

        $todos = Todo::query()
            ->whereKey($validated['ids'])
            ->get();

        $todoService->deleteMany($todos);

        return to_route('todos.index')
            ->with('status', $todos->count().' todos deleted.');
    }
}
