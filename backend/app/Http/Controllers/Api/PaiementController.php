<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PaiementRequest;
use App\Http\Resources\PaiementResource;
use App\Services\PaiementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaiementController extends Controller
{
    public function __construct(private PaiementService $service)
    {
    }

    public function index(Request $request)
    {
        return PaiementResource::collection($this->service->list($request->query(), $request->integer('per_page', 15)));
    }

    public function store(PaiementRequest $request): PaiementResource
    {
        return new PaiementResource($this->service->create($request->validated()));
    }

    public function show(int $paiement): PaiementResource
    {
        return new PaiementResource($this->service->find($paiement)->load('reservation.client'));
    }

    public function invoice(int $paiement)
    {
        $paiement = $this->service->find($paiement)->load(['reservation.client', 'reservation.chambre']);
        $reservation = $paiement->reservation;
        $client = $reservation?->client;
        $chambre = $reservation?->chambre;

        $content = implode("\n", [
            'Facture',
            'Reference: '.$paiement->reference_paiement,
            'Client: '.trim(($client?->prenom ?? '').' '.($client?->nom ?? '')),
            'Reservation: '.($reservation?->numero_reservation ?? '-'),
            'Chambre: '.($chambre?->numero ?? '-'),
            'Montant: '.number_format((float) $paiement->montant, 2).' MAD',
            'Statut: '.$paiement->statut,
            'Mode: '.$paiement->mode_paiement,
        ]);

        return response($content, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="facture-'.$paiement->reference_paiement.'.pdf"',
        ]);
    }

    public function update(PaiementRequest $request, int $paiement): PaiementResource
    {
        return new PaiementResource($this->service->update($paiement, $request->validated()));
    }

    public function destroy(int $paiement): JsonResponse
    {
        $this->service->delete($paiement);

        return response()->json(status: 204);
    }

}
