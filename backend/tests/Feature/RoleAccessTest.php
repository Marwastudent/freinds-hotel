<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class RoleAccessTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsRole(string $slug): void
    {
        $role = Role::firstOrCreate(['slug' => $slug], ['name' => ucfirst($slug)]);
        $user = User::factory()->create();
        $user->roles()->attach($role);

        Sanctum::actingAs($user);
    }

    public function test_receptionist_access_is_limited_to_front_desk_workflows(): void
    {
        $this->actingAsRole('receptionniste');

        $this->getJson('/api/dashboard')->assertOk();
        $this->getJson('/api/chambres')->assertOk();
        $this->getJson('/api/clients')->assertOk();
        $this->getJson('/api/reservations')->assertOk();
        $this->getJson('/api/chambres/availability?date_arrivee=2026-06-01&date_depart=2026-06-03&nombre_personnes=2')->assertOk();

        $this->getJson('/api/paiements')->assertForbidden();
        $this->getJson('/api/personnel/roles')->assertForbidden();
        $this->getJson('/api/reports/reservations')->assertForbidden();
    }

    public function test_housekeeping_and_technician_are_limited_to_rooms(): void
    {
        $this->actingAsRole('femme de menage');

        $this->getJson('/api/chambres')->assertOk();
        $this->getJson('/api/clients')->assertForbidden();
        $this->getJson('/api/reservations')->assertForbidden();

        $this->actingAsRole('technicien');

        $this->getJson('/api/chambres')->assertOk();
        $this->getJson('/api/reservations')->assertForbidden();
        $this->getJson('/api/paiements')->assertForbidden();
    }

    public function test_accountant_access_is_limited_to_billing_and_reports(): void
    {
        $this->actingAsRole('comptable');

        $this->getJson('/api/dashboard')->assertOk();
        $this->getJson('/api/paiements')->assertOk();
        $this->getJson('/api/reports/paiements')->assertOk();

        $this->getJson('/api/clients')->assertForbidden();
        $this->getJson('/api/tarifs')->assertForbidden();
        $this->getJson('/api/personnel/roles')->assertForbidden();
    }

    public function test_chief_personnel_access_is_limited_to_staff_and_reports(): void
    {
        $this->actingAsRole('chef personnel');

        $this->getJson('/api/dashboard')->assertOk();
        $this->getJson('/api/personnel/roles')->assertOk();
        $this->getJson('/api/personnel')->assertOk();
        $this->getJson('/api/reports/reservations')->assertOk();

        $this->getJson('/api/paiements')->assertForbidden();
        $this->getJson('/api/tarifs')->assertForbidden();
    }

    public function test_manager_and_admin_can_access_management_modules(): void
    {
        $this->actingAsRole('gestionnaire');

        $this->getJson('/api/dashboard')->assertOk();
        $this->getJson('/api/chambres')->assertOk();
        $this->getJson('/api/reservations')->assertOk();
        $this->getJson('/api/clients')->assertOk();
        $this->getJson('/api/paiements')->assertOk();
        $this->getJson('/api/tarifs')->assertOk();
        $this->getJson('/api/promotions')->assertOk();
        $this->getJson('/api/personnel')->assertOk();
        $this->getJson('/api/reports/reservations')->assertOk();

        $this->actingAsRole('administrateur');

        $this->getJson('/api/dashboard')->assertOk();
        $this->getJson('/api/personnel')->assertOk();
        $this->getJson('/api/tarifs')->assertOk();
    }
}
