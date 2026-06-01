<?php

namespace App\Services;

use App\Models\Promotion;
use App\Models\Tarif;
use App\Repositories\TarifRepository;
use Carbon\Carbon;

class TarifService extends CrudService
{
    public function __construct(protected TarifRepository $tarifs)
    {
        parent::__construct($tarifs);
    }

    public function create(array $data)
    {
        $data['prix_final'] = $this->calculateFinalPrice($data['prix_base'], $data['reduction_pourcentage'] ?? 0);

        return parent::create($data);
    }

    public function update(int $id, array $data)
    {
        if (isset($data['prix_base']) || isset($data['reduction_pourcentage'])) {
            $current = $this->tarifs->find($id);
            $base = $data['prix_base'] ?? $current->prix_base;
            $discount = $data['reduction_pourcentage'] ?? $current->reduction_pourcentage;
            $data['prix_final'] = $this->calculateFinalPrice($base, $discount);
        }

        return parent::update($id, $data);
    }

    public function priceForRoom(string $roomType, string $date, float $fallbackPrice): float
    {
        $tarif = $this->tarifs->activeFor($roomType, $date);
        $price = (float) ($tarif?->prix_final ?? $fallbackPrice);

        $promotion = Promotion::query()
            ->where('actif', true)
            ->whereDate('date_debut', '<=', Carbon::parse($date)->toDateString())
            ->whereDate('date_fin', '>=', Carbon::parse($date)->toDateString())
            ->orderByDesc('valeur_reduction')
            ->first();

        if (! $promotion) {
            return round($price, 2);
        }

        if ($promotion->type_reduction === 'fixe') {
            return max(0, round($price - (float) $promotion->valeur_reduction, 2));
        }

        return max(0, round($price * (1 - ((float) $promotion->valeur_reduction / 100)), 2));
    }

    private function calculateFinalPrice(float $base, float $discount): float
    {
        return max(0, round($base * (1 - ($discount / 100)), 2));
    }
}
