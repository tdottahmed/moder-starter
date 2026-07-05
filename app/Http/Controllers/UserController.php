<?php

namespace App\Http\Controllers;

use App\Http\Requests\Users\StoreUserRequest;
use App\Http\Requests\Users\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\DataTable\BuildsDataTableQuery;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;
use Spatie\QueryBuilder\AllowedFilter;

class UserController extends Controller
{
    use BuildsDataTableQuery;

    public function index(): Response
    {
        $this->authorize('viewAny', User::class);

        $users = $this->dataTable(
            User::query()->with('roles'),
            sortable: ['name', 'email', 'created_at'],
            filterable: [
                AllowedFilter::callback('search', function (Builder $query, $value) {
                    $query->where(fn (Builder $q) => $q
                        ->where('name', 'LIKE', "%{$value}%")
                        ->orWhere('email', 'LIKE', "%{$value}%"));
                }),
                AllowedFilter::callback('role', fn (Builder $query, $value) => $query->whereHas(
                    'roles',
                    fn (Builder $q) => $q->where('name', $value),
                )),
            ],
        );

        return Inertia::render('users/index', [
            'users' => UserResource::collection($users),
            'filters' => $this->dataTableFilters(['search', 'role', 'sort']),
            'roles' => Role::pluck('name'),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', User::class);

        return Inertia::render('users/create', [
            'roles' => Role::pluck('name'),
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $this->authorize('create', User::class);

        $user = User::create([
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'password' => Hash::make($request->validated('password')),
            'bio' => $request->validated('bio'),
        ]);

        $user->assignRole($request->validated('role'));

        if ($request->hasFile('avatar')) {
            $user->addMediaFromRequest('avatar')->toMediaCollection('avatar');
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User created.')]);

        return to_route('users.index');
    }

    public function edit(User $user): Response
    {
        $this->authorize('update', $user);

        return Inertia::render('users/edit', [
            'user' => new UserResource($user),
            'roles' => Role::pluck('name'),
        ]);
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $this->authorize('update', $user);

        $user->update($request->safe()->only(['name', 'email', 'bio']));
        $user->syncRoles([$request->validated('role')]);

        if ($request->hasFile('avatar')) {
            $user->addMediaFromRequest('avatar')->toMediaCollection('avatar');
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User updated.')]);

        return to_route('users.index');
    }

    public function destroy(User $user): RedirectResponse
    {
        $this->authorize('delete', $user);

        $user->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User deleted.')]);

        return to_route('users.index');
    }
}
