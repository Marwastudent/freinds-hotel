<?php

namespace Database\Seeders;

use App\Models\Chambre;
use App\Models\Client;
use App\Models\Paiement;
use App\Models\Permission;
use App\Models\Promotion;
use App\Models\Reservation;
use App\Models\Role;
use App\Models\Tarif;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $permissions = collect(['view', 'create', 'update', 'delete', 'reports', 'billing'])
            ->mapWithKeys(fn (string $slug) => [$slug => Permission::firstOrCreate(
                ['slug' => $slug],
                ['name' => ucfirst($slug), 'description' => 'Permission '.$slug],
            )]);

        $roles = [
            'administrateur' => ['view', 'create', 'update', 'delete', 'reports', 'billing'],
            'client' => ['view', 'create', 'update', 'delete', 'billing'],
            'receptionniste' => ['view', 'create', 'update'],
            'chef personnel' => ['view', 'create', 'update', 'delete', 'reports'],
            'technicien' => ['view', 'update'],
            'femme de menage' => ['view', 'update'],
        ];

        Role::whereIn('slug', ['gestionnaire', 'comptable'])->delete();

        foreach ($roles as $slug => $rolePermissions) {
            $role = Role::firstOrCreate(
                ['slug' => $slug],
                ['name' => ucfirst($slug), 'description' => 'Role '.$slug],
            );
            $role->permissions()->sync($permissions->only($rolePermissions)->pluck('id'));
        }

        $admin = User::firstOrCreate(
            ['email' => 'admin@hotel.test'],
            ['name' => 'Administrateur Hotel', 'password' => Hash::make('password')],
        );
        $admin->roles()->sync([Role::where('slug', 'administrateur')->value('id')]);

        $demoUsers = [
            ['email' => 'reception@hotel.test', 'name' => 'Receptionniste', 'role' => 'receptionniste'],
            ['email' => 'chef.personnel@hotel.test', 'name' => 'Chef Personnel', 'role' => 'chef personnel'],
            ['email' => 'technicien@hotel.test', 'name' => 'Technicien', 'role' => 'technicien'],
            ['email' => 'menage@hotel.test', 'name' => 'Femme de menage', 'role' => 'femme de menage'],
        ];

        foreach ($demoUsers as $demoUser) {
            $user = User::firstOrCreate(
                ['email' => $demoUser['email']],
                ['name' => $demoUser['name'], 'password' => Hash::make('password')],
            );
            $user->roles()->sync([Role::where('slug', $demoUser['role'])->value('id')]);
        }

        $rooms = [
            ['numero' => '0101', 'type' => 'Standard', 'prix_par_nuit' => 65, 'statut' => 'disponible', 'capacite' => 2, 'etage' => 1, 'nombre_lits' => 1, 'equipements' => ['wifi', 'climatisation'], 'vue' => 'jardin', 'description' => 'Chambre standard confortable.'],
            ['numero' => '0201', 'type' => 'Confort', 'prix_par_nuit' => 95, 'statut' => 'disponible', 'capacite' => 3, 'etage' => 2, 'nombre_lits' => 2, 'equipements' => ['wifi', 'tv', 'mini bar'], 'vue' => 'piscine', 'description' => 'Chambre confort lumineuse.'],
            ['numero' => '0301', 'type' => 'VIP', 'prix_par_nuit' => 160, 'statut' => 'disponible', 'capacite' => 4, 'etage' => 3, 'nombre_lits' => 2, 'equipements' => ['wifi', 'jacuzzi', 'salon'], 'vue' => 'mer', 'description' => 'Chambre VIP avec espace salon.'],
            ['numero' => '0102', 'type' => 'Standard', 'prix_par_nuit' => 60, 'statut' => 'en maintenance', 'capacite' => 2, 'etage' => 1, 'nombre_lits' => 1, 'equipements' => ['wifi'], 'vue' => 'jardin', 'description' => 'Maintenance planifiee.'],
        ];

        foreach ($rooms as $room) {
            Chambre::firstOrCreate(['numero' => $room['numero']], $room);
        }

        $legacyRooms = [
            '101' => ['type' => 'Standard', 'etage' => 1, 'nombre_lits' => 1, 'equipements' => ['wifi', 'climatisation'], 'vue' => 'jardin'],
            '102' => ['type' => 'Standard', 'etage' => 1, 'nombre_lits' => 1, 'equipements' => ['wifi'], 'vue' => 'jardin'],
            '201' => ['type' => 'Confort', 'etage' => 2, 'nombre_lits' => 2, 'equipements' => ['wifi', 'tv', 'mini bar'], 'vue' => 'piscine'],
            '301' => ['type' => 'VIP', 'etage' => 3, 'nombre_lits' => 2, 'equipements' => ['wifi', 'jacuzzi', 'salon'], 'vue' => 'mer'],
        ];

        foreach ($legacyRooms as $number => $data) {
            Chambre::where('numero', $number)->update($data);
        }

        Tarif::firstOrCreate([
            'type_chambre' => 'standard',
            'saison' => 'haute saison',
            'date_debut' => now()->startOfMonth()->toDateString(),
        ], [
            'date_fin' => now()->addMonths(2)->endOfMonth()->toDateString(),
            'prix_base' => 75,
            'prix_final' => 75,
            'reduction_pourcentage' => 0,
            'actif' => true,
        ]);

        Tarif::firstOrCreate([
            'type_chambre' => 'suite',
            'saison' => 'basse saison',
            'date_debut' => now()->subMonth()->startOfMonth()->toDateString(),
        ], [
            'date_fin' => now()->addMonth()->endOfMonth()->toDateString(),
            'prix_base' => 160,
            'prix_final' => 136,
            'reduction_pourcentage' => 15,
            'actif' => true,
        ]);

        Promotion::firstOrCreate(['code' => 'WELCOME10'], [
            'nom' => 'Offre de bienvenue',
            'description' => 'Reduction de lancement.',
            'type_reduction' => 'pourcentage',
            'valeur_reduction' => 10,
            'date_debut' => now()->subWeek()->toDateString(),
            'date_fin' => now()->addMonth()->toDateString(),
            'actif' => true,
        ]);

        $client = Client::firstOrCreate(['email' => 'amina@example.com'], [
            'nom' => 'El Mansouri',
            'prenom' => 'Amina',
            'date_naissance' => now()->subYears(66)->toDateString(),
            'telephone' => '+212600000000',
            'adresse' => 'Casablanca',
            'piece_identite' => 'CIN-A12345',
        ]);
        $client->update(['date_naissance' => $client->date_naissance ?? now()->subYears(66)->toDateString()]);

        $reservation = Reservation::firstOrCreate(['numero_reservation' => 'RES-DEMO-001'], [
            'client_id' => $client->id,
            'chambre_id' => Chambre::where('numero', '0101')->value('id') ?? Chambre::where('numero', '101')->value('id'),
            'date_arrivee' => now()->addDay()->toDateString(),
            'date_depart' => now()->addDays(3)->toDateString(),
            'nombre_personnes' => 2,
            'statut' => 'confirmee',
            'montant_total' => 150,
        ]);

        Paiement::firstOrCreate(['reference_paiement' => 'PAY-DEMO-001'], [
            'reservation_id' => $reservation->id,
            'montant' => 75,
            'date_paiement' => now()->toDateString(),
            'statut' => 'payee',
            'mode_paiement' => 'especes',
        ]);
    }
}
