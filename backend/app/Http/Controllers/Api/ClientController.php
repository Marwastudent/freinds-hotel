<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ClientRequest;
use App\Http\Resources\ClientResource;
use App\Models\Client;
use App\Services\ClientService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClientController extends Controller
{
    public function __construct(private ClientService $service)
    {
    }

    public function index(Request $request)
    {
        return ClientResource::collection($this->service->list($request->query(), $request->integer('per_page', 15)));
    }

    public function store(ClientRequest $request): ClientResource
    {
        return new ClientResource($this->service->create($request->validated()));
    }

    public function show(int $client): ClientResource
    {
        return new ClientResource(Client::with('reservations.chambre')->findOrFail($client));
    }

    public function update(ClientRequest $request, int $client): ClientResource
    {
        return new ClientResource($this->service->update($client, $request->validated()));
    }

    public function destroy(int $client): JsonResponse
    {
        $this->service->delete($client);

        return response()->json(status: 204);
    }
}
