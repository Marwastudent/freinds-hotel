<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReservationRequest;
use App\Http\Resources\ReservationResource;
use App\Services\ReservationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    public function __construct(private ReservationService $service)
    {
    }

    public function index(Request $request)
    {
        return ReservationResource::collection($this->service->list($request->query(), $request->integer('per_page', 15)));
    }

    public function store(ReservationRequest $request): ReservationResource
    {
        return new ReservationResource($this->service->create($request->validated()));
    }

    public function show(int $reservation): ReservationResource
    {
        return new ReservationResource($this->service->find($reservation)->load(['client', 'chambre', 'paiements']));
    }

    public function update(ReservationRequest $request, int $reservation): ReservationResource
    {
        return new ReservationResource($this->service->update($reservation, $request->validated()));
    }

    public function cancel(int $reservation): ReservationResource
    {
        return new ReservationResource($this->service->cancel($reservation));
    }

    public function confirm(int $reservation): ReservationResource
    {
        return new ReservationResource($this->service->confirm($reservation));
    }

    public function checkIn(int $reservation): ReservationResource
    {
        return new ReservationResource($this->service->checkIn($reservation));
    }

    public function checkOut(int $reservation): ReservationResource
    {
        return new ReservationResource($this->service->checkOut($reservation));
    }

    public function destroy(int $reservation): JsonResponse
    {
        $this->service->delete($reservation);

        return response()->json(status: 204);
    }
}
