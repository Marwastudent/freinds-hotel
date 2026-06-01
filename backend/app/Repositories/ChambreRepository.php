<?php

namespace App\Repositories;

use App\Models\Chambre;
use App\Models\Reservation;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class ChambreRepository extends BaseRepository
{
    public function __construct(Chambre $model)
    {
        parent::__construct($model);
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
        $query
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('numero', 'like', "%{$search}%")
                        ->orWhere('type', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhere('vue', 'like', "%{$search}%");
                });
            })
            ->when($filters['statut'] ?? null, fn (Builder $query, string $status) => $query->where('statut', $status))
            ->when($filters['exclude_statuts'] ?? null, fn (Builder $query, array $statuses) => $query->whereNotIn('statut', $statuses))
            ->when($filters['type'] ?? null, fn (Builder $query, string $type) => $query->where('type', $type))
            ->when($filters['vue'] ?? null, fn (Builder $query, string $view) => $query->where('vue', $view))
            ->when($filters['etage'] ?? null, fn (Builder $query, int $floor) => $query->where('etage', $floor))
            ->when($filters['capacite'] ?? null, fn (Builder $query, int $capacity) => $query->where('capacite', '>=', $capacity));
    }

    public function availableBetween(string $arrival, string $departure, ?int $capacity = null, ?int $floor = null): Collection
    {
        return Chambre::query()
            ->whereNotIn('statut', [Chambre::STATUS_MAINTENANCE, Chambre::STATUS_MENAGE])
            ->when($capacity, fn (Builder $query) => $query->where('capacite', '>=', $capacity))
            ->when($floor !== null, fn (Builder $query) => $query->where('etage', $floor))
            ->whereDoesntHave('reservations', function (Builder $query) use ($arrival, $departure) {
                $query->whereIn('statut', [Reservation::STATUS_CONFIRMEE, Reservation::STATUS_ATTENTE, Reservation::STATUS_SEJOUR])
                    ->where('date_arrivee', '<', $departure)
                    ->where('date_depart', '>', $arrival);
            })
            ->orderBy('etage')
            ->orderBy('prix_par_nuit')
            ->get();
    }
}
