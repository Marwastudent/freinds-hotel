<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\TarifRequest;
use App\Http\Resources\TarifResource;
use App\Services\TarifService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TarifController extends Controller
{
    public function __construct(private TarifService $service)
    {
    }

    public function index(Request $request)
    {
        return TarifResource::collection($this->service->list($request->query(), $request->integer('per_page', 15)));
    }

    public function store(TarifRequest $request): TarifResource
    {
        return new TarifResource($this->service->create($request->validated()));
    }

    public function show(int $tarif): TarifResource
    {
        return new TarifResource($this->service->find($tarif));
    }

    public function update(TarifRequest $request, int $tarif): TarifResource
    {
        return new TarifResource($this->service->update($tarif, $request->validated()));
    }

    public function destroy(int $tarif): JsonResponse
    {
        $this->service->delete($tarif);

        return response()->json(status: 204);
    }
}
