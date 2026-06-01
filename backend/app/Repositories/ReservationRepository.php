<?php

namespace App\Repositories;

use App\Models\Reservation;
use Illuminate\Database\Eloquent\Builder;

class ReservationRepository extends BaseRepository
{
    public function __construct(Reservation $model)
    {
        parent::__construct($model);
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
        $query->with(['client', 'chambre'])
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where('numero_reservation', 'like', "%{$search}%")
                    ->orWhereHas('client', function (Builder $query) use ($search) {
                        $query->where('nom', 'like', "%{$search}%")
                            ->orWhere('prenom', 'like', "%{$search}%");
                    });
            })
            ->when($filters['statut'] ?? null, fn (Builder $query, string $status) => $query->where('statut', $status))
            ->when($filters['date'] ?? null, function (Builder $query, string $date) {
                $query->whereDate('date_arrivee', '<=', $date)->whereDate('date_depart', '>', $date);
            })
            ->when(($filters['date_from'] ?? null) && ($filters['date_to'] ?? null), function (Builder $query) use ($filters) {
                $query
                    ->whereDate('date_arrivee', '<=', $filters['date_to'])
                    ->whereDate('date_depart', '>=', $filters['date_from']);
            });
    }
}
