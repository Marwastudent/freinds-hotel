<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReservationRequest extends FormRequest
{
    public function rules(): array
    {
        $required = $this->isMethod('post') ? 'required' : 'sometimes';

        return [
            'numero_reservation' => ['nullable', 'string', 'max:80', Rule::unique('reservations', 'numero_reservation')->ignore($this->route('reservation'))],
            'client_id' => [$required, 'exists:clients,id'],
            'chambre_id' => ['nullable', 'exists:chambres,id'],
            'date_arrivee' => [$required, 'date', 'after_or_equal:today'],
            'date_depart' => [$required, 'date', 'after:date_arrivee'],
            'nombre_personnes' => [$required, 'integer', 'min:1', 'max:20'],
            'statut' => [$required, Rule::in(['confirmee', 'en attente', 'en sejour', 'annulee', 'terminee'])],
        ];
    }
}
