<?php

namespace App\Repositories;

use App\Models\Promotion;
use Illuminate\Database\Eloquent\Builder;

class PromotionRepository extends BaseRepository
{
    public function __construct(Promotion $model)
    {
        parent::__construct($model);
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
        $query
            ->when($filters['search'] ?? null, fn (Builder $query, string $search) => $query->where('nom', 'like', "%{$search}%")->orWhere('code', 'like', "%{$search}%"))
            ->when(isset($filters['actif']), fn (Builder $query) => $query->where('actif', filter_var($filters['actif'], FILTER_VALIDATE_BOOL)));
    }
}
