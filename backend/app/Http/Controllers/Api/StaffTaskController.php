<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Chambre;
use App\Models\StaffTask;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class StaffTaskController extends Controller
{
    public function index(Request $request)
    {
        $tasks = StaffTask::query()
            ->with(['chambre', 'assignedTo.roles', 'assignedBy'])
            ->when($request->query('type'), fn ($query, string $type) => $query->where('type', $type))
            ->when($request->query('statut'), fn ($query, string $status) => $query->where('statut', $status))
            ->when($request->query('assigned_to'), fn ($query, string $userId) => $query->where('assigned_to', $userId))
            ->when($request->query('chambre_id'), fn ($query, string $roomId) => $query->where('chambre_id', $roomId))
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return response()->json($tasks);
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules(true));
        $data['assigned_by'] = $request->user()?->id;

        $task = StaffTask::create($data)->load(['chambre', 'assignedTo.roles', 'assignedBy']);

        return response()->json(['data' => $task], 201);
    }

    public function show(StaffTask $staffTask)
    {
        return response()->json(['data' => $staffTask->load(['chambre', 'assignedTo.roles', 'assignedBy'])]);
    }

    public function update(Request $request, StaffTask $staffTask)
    {
        $staffTask->update($request->validate($this->rules(false)));

        if ($staffTask->statut === 'terminee' && in_array($staffTask->chambre?->statut, [Chambre::STATUS_MENAGE, Chambre::STATUS_MAINTENANCE], true)) {
            $staffTask->chambre->update(['statut' => Chambre::STATUS_DISPONIBLE]);
        }

        return response()->json(['data' => $staffTask->fresh()->load(['chambre', 'assignedTo.roles', 'assignedBy'])]);
    }

    public function destroy(StaffTask $staffTask): JsonResponse
    {
        $staffTask->delete();

        return response()->json(status: 204);
    }

    private function rules(bool $creating): array
    {
        $required = $creating ? 'required' : 'sometimes';

        return [
            'titre' => [$required, 'string', 'max:180'],
            'description' => ['nullable', 'string'],
            'type' => [$required, Rule::in(['menage', 'maintenance', 'general'])],
            'chambre_id' => ['nullable', 'exists:chambres,id'],
            'assigned_to' => ['nullable', 'exists:users,id'],
            'statut' => [$required, Rule::in(['a faire', 'en cours', 'terminee'])],
            'priorite' => [$required, Rule::in(['basse', 'normale', 'haute'])],
            'date_echeance' => ['nullable', 'date'],
        ];
    }
}
