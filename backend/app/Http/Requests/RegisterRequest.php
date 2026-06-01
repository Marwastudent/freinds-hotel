<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function rules(): array
    {
        $clientRequired = \App\Models\User::query()->exists() ? 'required' : 'nullable';

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'nom' => [$clientRequired, 'string', 'max:150'],
            'prenom' => [$clientRequired, 'string', 'max:150'],
            'piece_identite' => [$clientRequired, 'string', 'max:120'],
            'date_naissance' => [$clientRequired, 'date', 'before:today'],
            'adresse' => ['nullable', 'string'],
        ];
    }
}
