<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ClientRequest extends FormRequest
{
    public function rules(): array
    {
        $required = $this->isMethod('post') ? 'required' : 'sometimes';

        return [
            'nom' => [$required, 'string', 'max:150'],
            'prenom' => [$required, 'string', 'max:150'],
            'date_naissance' => ['nullable', 'date', 'before:today'],
            'telephone' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('clients', 'email')->ignore($this->route('client'))],
            'adresse' => ['nullable', 'string'],
            'piece_identite' => ['nullable', 'string', 'max:120'],
        ];
    }
}
