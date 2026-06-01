<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ChambreRequest extends FormRequest
{
    public function rules(): array
    {
        $required = $this->isMethod('post') ? 'required' : 'sometimes';

        return [
            'numero' => ['nullable', 'string', 'max:50', Rule::unique('chambres', 'numero')->ignore($this->route('chambre'))],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'type' => [$required, Rule::in(['VIP', 'Confort', 'Standard'])],
            'prix_par_nuit' => [$required, 'numeric', 'min:0'],
            'statut' => [$required, Rule::in(['disponible', 'occupee', 'en maintenance', 'en menage'])],
            'description' => ['nullable', 'string'],
            'capacite' => [$required, 'integer', 'min:1', 'max:20'],
            'etage' => [$required, 'integer', 'min:0', 'max:200'],
            'nombre_lits' => [$required, 'integer', 'min:1', 'max:20'],
            'equipements' => ['nullable'],
            'vue' => ['nullable', Rule::in(['mer', 'jardin', 'piscine'])],
        ];
    }
}
