<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ClientResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'date_naissance' => $this->date_naissance?->toDateString(),
            'age' => $this->age,
            'senior' => $this->isSenior(),
            'telephone' => $this->telephone,
            'email' => $this->email,
            'adresse' => $this->adresse,
            'piece_identite' => $this->piece_identite,
            'reservations' => ReservationResource::collection($this->whenLoaded('reservations')),
            'reservations_count' => $this->whenCounted('reservations'),
        ];
    }
}
