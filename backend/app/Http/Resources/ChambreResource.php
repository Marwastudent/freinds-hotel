<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ChambreResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'numero' => $this->numero,
            'image_path' => $this->image_path,
            'image_url' => $this->image_path ? $request->getSchemeAndHttpHost().route('public.chambres.image', $this->id, false) : null,
            'type' => $this->type,
            'prix_par_nuit' => (float) $this->prix_par_nuit,
            'statut' => $this->statut,
            'description' => $this->description,
            'capacite' => $this->capacite,
            'etage' => $this->etage,
            'nombre_lits' => $this->nombre_lits,
            'equipements' => $this->equipements ?? [],
            'vue' => $this->vue,
            'created_at' => $this->created_at,
        ];
    }

    private function hasStoredImage(): bool
    {
        return (bool) $this->image_path && Storage::disk('public')->exists($this->image_path);
    }
}
