<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reclamation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ReclamationController extends Controller
{
    public function index(Request $request)
    {
        $reclamations = Reclamation::query()
            ->with(['client', 'reservation', 'chambre', 'assignedTo.roles', 'createdBy.roles'])
            ->when($request->query('statut'), fn ($query, string $status) => $query->where('statut', $status))
            ->when($request->query('priorite'), fn ($query, string $priority) => $query->where('priorite', $priority))
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return response()->json($reclamations);
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules(true));
        $data['created_by'] = $request->user()?->id;

        $reclamation = Reclamation::create($data)
            ->load(['client', 'reservation', 'chambre', 'assignedTo.roles', 'createdBy.roles']);

        return response()->json(['data' => $reclamation], 201);
    }

    public function show(Reclamation $reclamation)
    {
        return response()->json(['data' => $reclamation->load(['client', 'reservation', 'chambre', 'assignedTo.roles', 'createdBy.roles'])]);
    }

    public function update(Request $request, Reclamation $reclamation)
    {
        $reclamation->update($request->validate($this->rules(false)));

        return response()->json(['data' => $reclamation->fresh()->load(['client', 'reservation', 'chambre', 'assignedTo.roles', 'createdBy.roles'])]);
    }

    public function destroy(Reclamation $reclamation): JsonResponse
    {
        $reclamation->delete();

        return response()->json(status: 204);
    }

    private function rules(bool $creating): array
    {
        $required = $creating ? 'required' : 'sometimes';

        return [
            'client_id' => ['nullable', 'exists:clients,id'],
            'reservation_id' => ['nullable', 'exists:reservations,id'],
            'chambre_id' => ['nullable', 'exists:chambres,id'],
            'assigned_to' => ['nullable', 'exists:users,id'],
            'sujet' => [$required, 'string', 'max:180'],
            'description' => ['nullable', 'string'],
            'statut' => [$required, Rule::in(['ouverte', 'en cours', 'resolue'])],
            'priorite' => [$required, Rule::in(['basse', 'normale', 'haute'])],
        ];
    }
}
