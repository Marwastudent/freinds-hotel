<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaiementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reference_paiement' => $this->reference_paiement,
            'reservation_id' => $this->reservation_id,
            'montant' => (float) $this->montant,
            'date_paiement' => $this->date_paiement?->toDateString(),
            'statut' => $this->statut,
            'mode_paiement' => $this->mode_paiement,
            'reservation' => new ReservationResource($this->whenLoaded('reservation')),
        ];
    }
}
