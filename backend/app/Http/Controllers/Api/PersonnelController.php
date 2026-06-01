<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PersonnelRequest;
use App\Http\Resources\RoleResource;
use App\Http\Resources\UserResource;
use App\Services\PersonnelService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PersonnelController extends Controller
{
    public function __construct(private PersonnelService $service)
    {
    }

    public function index(Request $request)
    {
        $filters = $this->scopeFilters($request, $request->query());

        return UserResource::collection($this->service->list($filters, $request->integer('per_page', 15)));
    }

    public function store(PersonnelRequest $request): UserResource
    {
        $data = $request->validated();
        $this->authorizeChiefPersonnelRoles($request, $data['role_ids'] ?? []);

        return new UserResource($this->service->create($data));
    }

    public function show(Request $request, int $personnel): UserResource
    {
        $this->authorizeChiefPersonnelTarget($request, $personnel);

        return new UserResource($this->service->find($personnel)->load('roles'));
    }

    public function update(PersonnelRequest $request, int $personnel): UserResource
    {
        $this->authorizeChiefPersonnelTarget($request, $personnel);

        $data = $request->validated();
        $this->authorizeChiefPersonnelRoles($request, $data['role_ids'] ?? null);

        return new UserResource($this->service->update($personnel, $data));
    }

    public function destroy(Request $request, int $personnel): JsonResponse
    {
        $this->authorizeChiefPersonnelTarget($request, $personnel);

        $this->service->delete($personnel);

        return response()->json(status: 204);
    }

    public function roles()
    {
        $roles = $this->service->roles();

        if (request()->user()?->hasRole('chef personnel') && ! request()->user()?->hasRole('administrateur')) {
            $roles = $roles->whereIn('slug', ['femme de menage', 'technicien'])->values();
        }

        return RoleResource::collection($roles);
    }

    private function scopeFilters(Request $request, array $filters): array
    {
        if ($request->user()?->hasRole('chef personnel') && ! $request->user()?->hasRole('administrateur')) {
            $filters['roles'] = ['femme de menage', 'technicien'];
        }

        return $filters;
    }

    private function authorizeChiefPersonnelRoles(Request $request, ?array $roleIds): void
    {
        if (! $request->user()?->hasRole('chef personnel') || $request->user()?->hasRole('administrateur') || $roleIds === null) {
            return;
        }

        $allowedIds = $this->service->roles()
            ->whereIn('slug', ['femme de menage', 'technicien'])
            ->pluck('id')
            ->all();

        abort_unless(empty(array_diff($roleIds, $allowedIds)), 403, 'Le chef personnel gere uniquement les femmes de menage et les techniciens.');
    }

    private function authorizeChiefPersonnelTarget(Request $request, int $personnel): void
    {
        if (! $request->user()?->hasRole('chef personnel') || $request->user()?->hasRole('administrateur')) {
            return;
        }

        $target = $this->service->find($personnel)->load('roles');
        $managedRole = $target->roles->contains(fn ($role) => in_array($role->slug, ['femme de menage', 'technicien'], true));

        abort_unless($managedRole, 403, 'Le chef personnel gere uniquement les femmes de menage et les techniciens.');
    }
}
