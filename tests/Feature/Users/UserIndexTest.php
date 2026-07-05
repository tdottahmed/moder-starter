<?php

namespace Tests\Feature\Users;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class UserIndexTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['users.view', 'users.create', 'users.update', 'users.delete'] as $permission) {
            Permission::findOrCreate($permission);
        }

        Role::findOrCreate('viewer')->syncPermissions(['users.view']);
        Role::findOrCreate('admin')->syncPermissions(['users.view', 'users.create', 'users.update', 'users.delete']);
    }

    public function test_guests_are_redirected_to_login()
    {
        $this->get(route('users.index'))->assertRedirect(route('login'));
    }

    public function test_users_without_permission_are_forbidden()
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('users.index'))
            ->assertForbidden();
    }

    public function test_users_with_permission_can_view_the_index()
    {
        $viewer = User::factory()->create();
        $viewer->assignRole('viewer');

        User::factory()->count(3)->create();

        $this->actingAs($viewer)
            ->get(route('users.index'))
            ->assertOk();
    }

    public function test_search_filters_by_name_or_email()
    {
        $viewer = User::factory()->create(['name' => 'Searcher']);
        $viewer->assignRole('viewer');

        User::factory()->create(['name' => 'Findable Match']);
        User::factory()->create(['name' => 'Someone Else']);

        $this->actingAs($viewer)
            ->get(route('users.index', ['filter' => ['search' => 'Findable']]))
            ->assertInertia(fn ($page) => $page
                ->has('users.data', 1)
                ->where('users.data.0.name', 'Findable Match'));
    }

    public function test_role_filter_narrows_results()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $viewer = User::factory()->create();
        $viewer->assignRole('viewer');

        $this->actingAs($admin)
            ->get(route('users.index', ['filter' => ['role' => 'admin']]))
            ->assertInertia(fn ($page) => $page
                ->has('users.data', 1)
                ->where('users.data.0.name', $admin->name));
    }

    public function test_admin_can_create_a_user_and_assign_a_role()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)->post(route('users.store'), [
            'name' => 'New Person',
            'email' => 'new-person@example.com',
            'password' => 'password1234',
            'role' => 'viewer',
        ]);

        $response->assertRedirect(route('users.index'));

        $created = User::where('email', 'new-person@example.com')->firstOrFail();
        $this->assertTrue($created->hasRole('viewer'));
    }

    public function test_admin_cannot_delete_themselves()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $this->actingAs($admin)
            ->delete(route('users.destroy', $admin))
            ->assertForbidden();

        $this->assertNotSoftDeleted($admin);
    }

    public function test_admin_can_delete_another_user()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $target = User::factory()->create();
        $target->assignRole('viewer');

        $this->actingAs($admin)
            ->delete(route('users.destroy', $target))
            ->assertRedirect(route('users.index'));

        $this->assertSoftDeleted($target);
    }
}
