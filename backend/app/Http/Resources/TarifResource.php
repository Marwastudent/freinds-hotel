<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TarifResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type_chambre' => $this->type_chambre,
            'saison' => $this->saison,
            'date_debut' => $this->date_debut?->toDateString(),
            'date_fin' => $this->date_fin?->toDateString(),
            'prix_base' => (float) $this->prix_base,
            'prix_final' => (float) $this->prix_final,
            'reduction_pourcentage' => (float) $this->reduction_pourcentage,
            'actif' => (bool) $this->actif,
        ];
    }
}
