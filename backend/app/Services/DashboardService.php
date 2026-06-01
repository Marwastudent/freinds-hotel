<?php

namespace App\Services;

use App\Models\Chambre;
use App\Models\Client;
use App\Models\Paiement;
use App\Models\Reservation;
use Carbon\Carbon;

class DashboardService
{
    public function stats(): array
    {
        $today = Carbon::today()->toDateString();

        return [
            'general' => [
                'clients' => Client::count(),
                'chambres' => Chambre::count(),
                'reservations' => Reservation::count(),
                'chambres_disponibles' => Chambre::where('statut', Chambre::STATUS_DISPONIBLE)->count(),
                'chambres_occupees' => Chambre::where('statut', Chambre::STATUS_OCCUPEE)->count(),
                'chambres_maintenance' => Chambre::where('statut', Chambre::STATUS_MAINTENANCE)->count(),
                'chambres_menage' => Chambre::where('statut', Chambre::STATUS_MENAGE)->count(),
                'arrivees_aujourdhui' => Reservation::whereDate('date_arrivee', $today)->count(),
                'departs_aujourdhui' => Reservation::whereDate('date_depart', $today)->count(),
            ],
            'arrivees_du_jour' => Reservation::with(['client', 'chambre'])
                ->whereDate('date_arrivee', $today)
                ->latest()
                ->limit(8)
                ->get(),
            'departs_du_jour' => Reservation::with(['client', 'chambre'])
                ->whereDate('date_depart', $today)
                ->latest()
                ->limit(8)
                ->get(),
            'reservations_du_jour' => Reservation::with(['client', 'chambre'])
                ->whereDate('date_arrivee', '<=', $today)
                ->whereDate('date_depart', '>=', $today)
                ->latest()
                ->limit(10)
                ->get(),
            'finances' => [
                'revenu_total' => (float) Paiement::where('statut', 'payee')->sum('montant'),
                'revenu_mois' => (float) Paiement::where('statut', 'payee')->whereMonth('date_paiement', now()->month)->sum('montant'),
                'paiements_en_attente' => (float) Paiement::where('statut', 'non payee')->sum('montant'),
            ],
            'analyses' => [
                'reservations_par_statut' => Reservation::query()->selectRaw('statut, count(*) as total')->groupBy('statut')->pluck('total', 'statut'),
                'chambres_par_statut' => Chambre::query()->selectRaw('statut, count(*) as total')->groupBy('statut')->pluck('total', 'statut'),
                'revenus_6_mois' => Paiement::query()
                    ->where('date_paiement', '>=', now()->subMonths(5)->startOfMonth())
                    ->where('statut', 'payee')
                    ->get()
                    ->groupBy(fn (Paiement $paiement) => $paiement->date_paiement->format('Y-m'))
                    ->map(fn ($items) => round((float) $items->sum('montant'), 2)),
            ],
        ];
    }
}
