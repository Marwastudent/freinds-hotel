<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Chambre extends Model
{
    use HasFactory;

    public const STATUS_DISPONIBLE = 'disponible';
    public const STATUS_OCCUPEE = 'occupee';
    public const STATUS_MAINTENANCE = 'en maintenance';
    public const STATUS_MENAGE = 'en menage';

    protected $fillable = [
        'numero',
        'image_path',
        'type',
        'prix_par_nuit',
        'statut',
        'description',
        'capacite',
        'etage',
        'nombre_lits',
        'equipements',
        'vue',
    ];

    protected function casts(): array
    {
        return [
            'prix_par_nuit' => 'decimal:2',
            'capacite' => 'integer',
            'etage' => 'integer',
            'nombre_lits' => 'integer',
            'equipements' => 'array',
        ];
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }
}
