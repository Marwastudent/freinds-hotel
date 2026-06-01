<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Reservation extends Model
{
    use HasFactory;

    public const STATUS_CONFIRMEE = 'confirmee';
    public const STATUS_ATTENTE = 'en attente';
    public const STATUS_SEJOUR = 'en sejour';
    public const STATUS_ANNULEE = 'annulee';
    public const STATUS_TERMINEE = 'terminee';

    protected $fillable = [
        'numero_reservation',
        'client_id',
        'chambre_id',
        'date_arrivee',
        'date_depart',
        'nombre_personnes',
        'statut',
        'montant_total',
    ];

    protected function casts(): array
    {
        return [
            'date_arrivee' => 'date',
            'date_depart' => 'date',
            'nombre_personnes' => 'integer',
            'montant_total' => 'decimal:2',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function chambre(): BelongsTo
    {
        return $this->belongsTo(Chambre::class);
    }

    public function paiements(): HasMany
    {
        return $this->hasMany(Paiement::class);
    }
}
