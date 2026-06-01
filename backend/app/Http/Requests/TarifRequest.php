<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TarifRequest extends FormRequest
{
    public function rules(): array
    {
        $required = $this->isMethod('post') ? 'required' : 'sometimes';

        return [
            'type_chambre' => [$required, 'string', 'max:100'],
            'saison' => [$required, Rule::in(['haute saison', 'basse saison', 'offre promotionnelle'])],
            'date_debut' => [$required, 'date'],
            'date_fin' => [$required, 'date', 'after_or_equal:date_debut'],
            'prix_base' => [$required, 'numeric', 'min:0'],
            'reduction_pourcentage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'actif' => ['sometimes', 'boolean'],
        ];
    }
}
