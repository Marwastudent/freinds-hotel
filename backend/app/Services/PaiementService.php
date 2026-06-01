<?php

namespace App\Services;

use App\Repositories\PaiementRepository;

class PaiementService extends CrudService
{
    public function __construct(PaiementRepository $paiements)
    {
        parent::__construct($paiements);
    }

    public function create(array $data)
    {
        $data['reference_paiement'] = $data['reference_paiement'] ?? 'PAY-'.now()->format('YmdHis').'-'.random_int(100, 999);
        $data['mode_paiement'] = 'especes';

        return parent::create($data)->load('reservation.client');
    }
}
