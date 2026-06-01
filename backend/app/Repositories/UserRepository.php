<?php

namespace App\Repositories;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

class UserRepository extends BaseRepository
{
    public function __construct(User $model)
    {
        parent::__construct($model);
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
        $query->with('roles')
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%");
            })
            ->when($filters['role'] ?? null, function (Builder $query, string $role) {
                $query->whereHas('roles', fn (Builder $query) => $query->where('slug', $role));
            })
            ->when($filters['roles'] ?? null, function (Builder $query, array $roles) {
                $query->whereHas('roles', fn (Builder $query) => $query->whereIn('slug', $roles));
            });
    }
}
