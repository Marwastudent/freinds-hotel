<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\DashboardService;

class DashboardController extends Controller
{
    public function __construct(private DashboardService $service)
    {
    }

    public function __invoke(): array
    {
        return $this->service->stats();
    }
}
