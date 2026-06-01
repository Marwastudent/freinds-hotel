<?php

namespace Tests\Feature;

use App\Models\Chambre;
use App\Models\Client;
use App\Models\Paiement;
use App\Models\Reservation;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HotelWorkflowTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $housekeeper;

    protected function setUp(): void
    {
        parent::setUp();

        $role = Role::create(['name' => 'Administrateur', 'slug' => 'administrateur']);
        $this->admin = User::factory()->create();
        $this->admin->roles()->attach($role);

        $housekeepingRole = Role::create(['name' => 'Femme de menage', 'slug' => 'femme de menage']);
        $this->housekeeper = User::factory()->create();
        $this->housekeeper->roles()->attach($housekeepingRole);

        Sanctum::actingAs($this->admin);
    }

    public function test_main_hotel_workflows_are_usable(): void
    {
        $room = $this->postJson('/api/chambres', [
            'numero' => 'T101',
            'type' => 'Standard',
            'prix_par_nuit' => 80,
            'statut' => 'disponible',
            'description' => 'Chambre de test',
            'capacite' => 2,
            'etage' => 1,
            'nombre_lits' => 1,
            'equipements' => ['wifi', 'tv'],
            'vue' => 'jardin',
        ])->assertCreated()->json('data');

        $this->getJson('/api/chambres')->assertOk()->assertJsonPath('data.0.numero', 'T101');

        $this->putJson('/api/chambres/'.$room['id'], [
            'statut' => 'en menage',
        ])->assertOk()->assertJsonPath('data.statut', 'en menage');

        $client = $this->postJson('/api/clients', [
            'nom' => 'Benali',
            'prenom' => 'Samir',
            'date_naissance' => now()->subYears(35)->toDateString(),
            'telephone' => '+212600000001',
            'email' => 'samir.benali@example.test',
            'adresse' => 'Casablanca',
            'piece_identite' => 'CIN-T001',
        ])->assertCreated()->json('data');

        $this->getJson('/api/clients/'.$client['id'])
            ->assertOk()
            ->assertJsonPath('data.email', 'samir.benali@example.test');

        $this->putJson('/api/chambres/'.$room['id'], [
            'statut' => 'disponible',
        ])->assertOk();

        $arrival = now()->addDays(2)->toDateString();
        $departure = now()->addDays(4)->toDateString();

        $this->getJson('/api/chambres/availability?date_arrivee='.$arrival.'&date_depart='.$departure.'&nombre_personnes=2')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $reservation = $this->postJson('/api/reservations', [
            'client_id' => $client['id'],
            'chambre_id' => $room['id'],
            'date_arrivee' => $arrival,
            'date_depart' => $departure,
            'nombre_personnes' => 2,
            'statut' => 'confirmee',
        ])->assertCreated()->json('data');

        $this->assertDatabaseHas('chambres', [
            'id' => $room['id'],
            'statut' => Chambre::STATUS_DISPONIBLE,
        ]);

        $this->patchJson('/api/reservations/'.$reservation['id'].'/check-in')
            ->assertOk()
            ->assertJsonPath('data.statut', Reservation::STATUS_SEJOUR);

        $this->assertDatabaseHas('chambres', [
            'id' => $room['id'],
            'statut' => Chambre::STATUS_OCCUPEE,
        ]);

        $payment = $this->postJson('/api/paiements', [
            'reservation_id' => $reservation['id'],
            'montant' => 160,
            'date_paiement' => now()->toDateString(),
            'statut' => 'payee',
            'mode_paiement' => 'especes',
        ])->assertCreated()->json('data');

        $this->getJson('/api/paiements/'.$payment['id'].'/invoice')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/pdf')
            ->assertSee('Facture', false)
            ->assertSee('PAY-', false);

        $this->patchJson('/api/reservations/'.$reservation['id'].'/check-out')
            ->assertOk()
            ->assertJsonPath('data.statut', Reservation::STATUS_TERMINEE);

        $this->assertDatabaseHas('chambres', [
            'id' => $room['id'],
            'statut' => Chambre::STATUS_MENAGE,
        ]);

        $this->assertDatabaseHas('staff_tasks', [
            'chambre_id' => $room['id'],
            'type' => 'menage',
            'statut' => 'a faire',
            'titre' => 'Menage chambre T101',
        ]);

        Sanctum::actingAs($this->housekeeper);
        $this->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonFragment(['title' => 'Menage a faire'])
            ->assertJsonFragment(['message' => 'Chambre T101 - a faire.']);
        Sanctum::actingAs($this->admin);

        $tarif = $this->postJson('/api/tarifs', [
            'type_chambre' => 'Standard',
            'saison' => 'haute saison',
            'date_debut' => now()->addMonth()->startOfMonth()->toDateString(),
            'date_fin' => now()->addMonth()->endOfMonth()->toDateString(),
            'prix_base' => 90,
            'reduction_pourcentage' => 10,
            'actif' => true,
        ])->assertCreated()->json('data');

        $this->putJson('/api/tarifs/'.$tarif['id'], [
            'prix_base' => 100,
            'reduction_pourcentage' => 20,
        ])->assertOk()->assertJsonPath('data.prix_final', 80);

        $promotion = $this->postJson('/api/promotions', [
            'nom' => 'Weekend',
            'code' => 'WEEKEND',
            'description' => 'Offre weekend',
            'type_reduction' => 'pourcentage',
            'valeur_reduction' => 15,
            'date_debut' => now()->toDateString(),
            'date_fin' => now()->addWeek()->toDateString(),
            'actif' => true,
        ])->assertCreated()->json('data');

        $this->deleteJson('/api/promotions/'.$promotion['id'])->assertNoContent();

        $role = Role::create([
            'name' => 'Receptionniste',
            'slug' => 'receptionniste',
        ]);

        $personnel = $this->postJson('/api/personnel', [
            'name' => 'Agent Test',
            'email' => 'agent@example.test',
            'password' => 'password123',
            'role_ids' => [$role->id],
        ])->assertCreated()->json('data');

        $this->getJson('/api/personnel/roles')
            ->assertOk()
            ->assertJsonFragment(['slug' => 'receptionniste']);
        $this->deleteJson('/api/personnel/'.$personnel['id'])->assertNoContent();

        $this->getJson('/api/reports/reservations')->assertOk();
        $this->getJson('/api/reports/reservations?format=csv')
            ->assertOk()
            ->assertSee('Numero reservation', false)
            ->assertSee('Client', false)
            ->assertDontSee('client.id', false)
            ->assertDontSee('chambre.created_at', false);

        $this->deleteJson('/api/paiements/'.$payment['id'])->assertNoContent();
        $this->deleteJson('/api/reservations/'.$reservation['id'])->assertNoContent();
        $this->deleteJson('/api/clients/'.$client['id'])->assertNoContent();
        $this->deleteJson('/api/chambres/'.$room['id'])->assertNoContent();

        $this->assertDatabaseMissing('paiements', ['id' => $payment['id']]);
        $this->assertDatabaseMissing('reservations', ['id' => $reservation['id']]);
        $this->assertDatabaseMissing('clients', ['id' => $client['id']]);
        $this->assertDatabaseMissing('chambres', ['id' => $room['id']]);
    }
}
