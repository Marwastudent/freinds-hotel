<?php

namespace App\Repositories;

use App\Models\Tarif;
use Illuminate\Database\Eloquent\Builder;

class TarifRepository extends BaseRepository
{
    public function __construct(Tarif $model)
    {
        parent::__construct($model);
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
        $query
            ->when($filters['type_chambre'] ?? null, fn (Builder $query, string $type) => $query->where('type_chambre', $type))
            ->when($filters['saison'] ?? null, fn (Builder $query, string $season) => $query->where('saison', $season))
            ->when(isset($filters['actif']), fn (Builder $query) => $query->where('actif', filter_var($filters['actif'], FILTER_VALIDATE_BOOL)));
    }

    public function activeFor(string $roomType, string $date): ?Tarif
    {
        return Tarif::query()
            ->where('type_chambre', $roomType)
            ->where('actif', true)
            ->whereDate('date_debut', '<=', $date)
            ->whereDate('date_fin', '>=', $date)
            ->orderByDesc('prix_final')
            ->first();
    }
}
