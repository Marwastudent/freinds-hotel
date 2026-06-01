<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PaiementRequest extends FormRequest
{
    public function rules(): array
    {
        $required = $this->isMethod('post') ? 'required' : 'sometimes';

        return [
            'reference_paiement' => ['nullable', 'string', 'max:80', Rule::unique('paiements', 'reference_paiement')->ignore($this->route('paiement'))],
            'reservation_id' => [$required, 'exists:reservations,id'],
            'montant' => [$required, 'numeric', 'min:0'],
            'date_paiement' => [$required, 'date'],
            'statut' => [$required, Rule::in(['payee', 'non payee'])],
            'mode_paiement' => [$required, Rule::in(['especes'])],
        ];
    }
}
