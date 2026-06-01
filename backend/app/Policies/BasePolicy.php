<?php

namespace App\Policies;

use App\Models\User;

class BasePolicy
{
    public function before(User $user): ?bool
    {
        return $user->hasRole('administrateur') ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->hasPermission('view');
    }

    public function view(User $user): bool
    {
        return $user->hasPermission('view');
    }

    public function create(User $user): bool
    {
        return $user->hasPermission('create');
    }

    public function update(User $user): bool
    {
        return $user->hasPermission('update');
    }

    public function delete(User $user): bool
    {
        return $user->hasPermission('delete');
    }
}
