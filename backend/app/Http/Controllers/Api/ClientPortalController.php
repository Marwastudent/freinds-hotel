<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ClientResource;
use App\Http\Resources\PaiementResource;
use App\Http\Resources\ReservationResource;
use App\Models\Client;
use App\Models\Paiement;
use App\Models\Reservation;
use App\Services\ReservationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClientPortalController extends Controller
{
    public function __construct(private ReservationService $reservations)
    {
    }

    public function profile(Request $request): ClientResource
    {
        return new ClientResource($this->client($request)->load('reservations.chambre', 'reservations.paiements'));
    }

    public function updateProfile(Request $request): ClientResource
    {
        $user = $request->user();
        $client = $this->client($request);

        $data = $request->validate([
            'nom' => ['required', 'string', 'max:150'],
            'prenom' => ['required', 'string', 'max:150'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('clients', 'email')->ignore($client->id),
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'adresse' => ['nullable', 'string'],
            'piece_identite' => ['required', 'string', 'max:120'],
            'date_naissance' => ['required', 'date', 'before:today'],
        ]);

        $client->update($data);
        $user->update([
            'name' => trim($data['prenom'].' '.$data['nom']),
            'email' => $data['email'],
        ]);

        return new ClientResource($client->fresh()->load('reservations.chambre', 'reservations.paiements'));
    }

    public function deleteProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $client = $this->client($request)->load('reservations.chambre', 'reservations.paiements');

        foreach ($client->reservations as $reservation) {
            $reservation->paiements()->delete();
            $reservation->chambre?->update(['statut' => 'disponible']);
            $reservation->delete();
        }

        $client->delete();
        $user->tokens()->delete();
        $user->delete();

        return response()->json(status: 204);
    }

    public function reservations(Request $request)
    {
        return ReservationResource::collection(
            $this->client($request)->reservations()->with(['chambre', 'paiements'])->latest()->get()
        );
    }

    public function createReservation(Request $request): ReservationResource
    {
        $data = $request->validate([
            'chambre_id' => ['nullable', 'exists:chambres,id'],
            'date_arrivee' => ['required', 'date', 'after_or_equal:today'],
            'date_depart' => ['required', 'date', 'after:date_arrivee'],
            'nombre_personnes' => ['required', 'integer', 'min:1', 'max:20'],
        ]);

        $reservation = $this->reservations->create([
            ...$data,
            'client_id' => $this->client($request)->id,
            'statut' => Reservation::STATUS_ATTENTE,
        ]);

        return new ReservationResource($reservation);
    }

    public function cancelReservation(Request $request, Reservation $reservation): ReservationResource
    {
        abort_unless((int) $reservation->client_id === (int) $this->client($request)->id, 403);

        return new ReservationResource($this->reservations->cancel($reservation->id));
    }

    public function paiements(Request $request)
    {
        $reservationIds = $this->client($request)->reservations()->pluck('id');

        return PaiementResource::collection(
            Paiement::with('reservation.chambre')
                ->whereIn('reservation_id', $reservationIds)
                ->latest()
                ->get()
        );
    }

    private function client(Request $request): Client
    {
        $user = $request->user();

        if ($user->client()->exists()) {
            return $user->client()->firstOrFail();
        }

        $parts = preg_split('/\s+/', trim($user->name), 2) ?: [];

        return $user->client()->create([
            'prenom' => $parts[0] ?? 'Client',
            'nom' => $parts[1] ?? $user->name,
            'email' => $user->email,
        ]);
    }
}
