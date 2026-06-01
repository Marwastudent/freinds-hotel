<?php

namespace App\Services;

use App\Models\Role;
use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Hash;

class PersonnelService extends CrudService
{
    public function __construct(protected UserRepository $users)
    {
        parent::__construct($users);
    }

    public function create(array $data)
    {
        $roleIds = $data['role_ids'] ?? [];
        unset($data['role_ids']);
        $data['password'] = Hash::make($data['password']);

        $user = parent::create($data);
        $user->roles()->sync($roleIds);

        return $user->load('roles');
    }

    public function update(int $id, array $data)
    {
        $roleIds = $data['role_ids'] ?? null;
        unset($data['role_ids']);

        if (! empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user = parent::update($id, $data);

        if (is_array($roleIds)) {
            $user->roles()->sync($roleIds);
        }

        return $user->load('roles');
    }

    public function roles()
    {
        return Role::query()->with('permissions')->orderBy('name')->get();
    }
}
