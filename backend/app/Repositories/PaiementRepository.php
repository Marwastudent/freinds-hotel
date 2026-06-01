<?php

namespace App\Repositories;

use App\Models\Paiement;
use Illuminate\Database\Eloquent\Builder;

class PaiementRepository extends BaseRepository
{
    public function __construct(Paiement $model)
    {
        parent::__construct($model);
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
        $query->with('reservation.client')
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('reference_paiement', 'like', "%{$search}%")
                        ->orWhereHas('reservation', fn (Builder $query) => $query->where('numero_reservation', 'like', "%{$search}%"))
                        ->orWhereHas('reservation.client', function (Builder $query) use ($search) {
                            $query->where('nom', 'like', "%{$search}%")
                                ->orWhere('prenom', 'like', "%{$search}%");
                        });
                });
            })
            ->when($filters['statut'] ?? null, fn (Builder $query, string $status) => $query->where('statut', $status))
            ->when($filters['mode_paiement'] ?? null, fn (Builder $query, string $mode) => $query->where('mode_paiement', $mode));
    }
}
