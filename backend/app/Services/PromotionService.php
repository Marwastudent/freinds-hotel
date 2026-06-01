<?php

namespace App\Services;

use App\Repositories\PromotionRepository;

class PromotionService extends CrudService
{
    public function __construct(PromotionRepository $promotions)
    {
        parent::__construct($promotions);
    }
}
