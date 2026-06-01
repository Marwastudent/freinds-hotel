<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PromotionRequest;
use App\Http\Resources\PromotionResource;
use App\Services\PromotionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PromotionController extends Controller
{
    public function __construct(private PromotionService $service)
    {
    }

    public function index(Request $request)
    {
        return PromotionResource::collection($this->service->list($request->query(), $request->integer('per_page', 15)));
    }

    public function store(PromotionRequest $request): PromotionResource
    {
        return new PromotionResource($this->service->create($request->validated()));
    }

    public function show(int $promotion): PromotionResource
    {
        return new PromotionResource($this->service->find($promotion));
    }

    public function update(PromotionRequest $request, int $promotion): PromotionResource
    {
        return new PromotionResource($this->service->update($promotion, $request->validated()));
    }

    public function destroy(int $promotion): JsonResponse
    {
        $this->service->delete($promotion);

        return response()->json(status: 204);
    }
}
