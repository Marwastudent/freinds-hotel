<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PromotionRequest extends FormRequest
{
    public function rules(): array
    {
        $required = $this->isMethod('post') ? 'required' : 'sometimes';

        return [
            'nom' => [$required, 'string', 'max:150'],
            'code' => ['nullable', 'string', 'max:50', Rule::unique('promotions', 'code')->ignore($this->route('promotion'))],
            'description' => ['nullable', 'string'],
            'type_reduction' => [$required, Rule::in(['pourcentage', 'fixe'])],
            'valeur_reduction' => [$required, 'numeric', 'min:0'],
            'date_debut' => [$required, 'date'],
            'date_fin' => [$required, 'date', 'after_or_equal:date_debut'],
            'actif' => ['sometimes', 'boolean'],
        ];
    }
}
