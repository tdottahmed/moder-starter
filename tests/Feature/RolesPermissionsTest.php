<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RolesPermissionsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('users.view');
        Role::findOrCreate('viewer')->syncPermissions(['users.view']);
    }

    public function test_route_permission_middleware_blocks_users_without_the_permission()
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('users.index'))
            ->assertForbidden();
    }

    public function test_route_permission_middleware_allows_users_with_the_permission()
    {
        $user = User::factory()->create();
        $user->assignRole('viewer');

        $this->actingAs($user)
            ->get(route('users.index'))
            ->assertOk();
    }

    public function test_inertia_shares_the_users_roles_and_permissions()
    {
        $user = User::factory()->create();
        $user->assignRole('viewer');

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertInertia(fn ($page) => $page
                ->where('auth.roles', ['viewer'])
                ->where('auth.permissions', ['users.view']));
    }

    public function test_guest_shares_empty_roles_and_permissions()
    {
        $this->get(route('home'))
            ->assertInertia(fn ($page) => $page
                ->where('auth.roles', [])
                ->where('auth.permissions', []));
    }
}
