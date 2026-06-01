<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReservationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'numero_reservation' => $this->numero_reservation,
            'client_id' => $this->client_id,
            'chambre_id' => $this->chambre_id,
            'date_arrivee' => $this->date_arrivee?->toDateString(),
            'date_depart' => $this->date_depart?->toDateString(),
            'nombre_personnes' => $this->nombre_personnes,
            'statut' => $this->statut,
            'montant_total' => (float) $this->montant_total,
            'client' => new ClientResource($this->whenLoaded('client')),
            'chambre' => new ChambreResource($this->whenLoaded('chambre')),
            'paiements' => PaiementResource::collection($this->whenLoaded('paiements')),
        ];
    }
}
