<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Tarif extends Model
{
    use HasFactory;

    protected $fillable = [
        'type_chambre',
        'saison',
        'date_debut',
        'date_fin',
        'prix_base',
        'prix_final',
        'reduction_pourcentage',
        'actif',
    ];

    protected function casts(): array
    {
        return [
            'date_debut' => 'date',
            'date_fin' => 'date',
            'prix_base' => 'decimal:2',
            'prix_final' => 'decimal:2',
            'reduction_pourcentage' => 'decimal:2',
            'actif' => 'boolean',
        ];
    }
}
