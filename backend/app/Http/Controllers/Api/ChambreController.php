<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ChambreRequest;
use App\Http\Resources\ChambreResource;
use App\Services\ChambreService;
use App\Services\ReservationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ChambreController extends Controller
{
    public function __construct(private ChambreService $service, private ReservationService $reservations)
    {
    }

    public function index(Request $request)
    {
        return ChambreResource::collection($this->service->list($request->query(), $request->integer('per_page', 15)));
    }

    public function publicIndex(Request $request)
    {
        return ChambreResource::collection($this->service->list([
            ...$request->query(),
            'exclude_statuts' => ['en maintenance', 'en menage'],
        ], $request->integer('per_page', 100)));
    }

    public function image(int $chambre)
    {
        $room = $this->service->find($chambre);

        abort_unless($room->image_path && Storage::disk('public')->exists($room->image_path), 404);

        return Storage::disk('public')->response($room->image_path);
    }

    public function store(ChambreRequest $request): ChambreResource
    {
        return new ChambreResource($this->service->create($request->validated()));
    }

    public function show(int $chambre): ChambreResource
    {
        return new ChambreResource($this->service->find($chambre));
    }

    public function update(ChambreRequest $request, int $chambre): ChambreResource
    {
        return new ChambreResource($this->service->update($chambre, $request->validated()));
    }

    public function destroy(int $chambre): JsonResponse
    {
        $this->service->delete($chambre);

        return response()->json(status: 204);
    }

    public function availability(Request $request)
    {
        $data = $request->validate([
            'date_arrivee' => ['required', 'date'],
            'date_depart' => ['required', 'date', 'after:date_arrivee'],
            'nombre_personnes' => ['nullable', 'integer', 'min:1'],
            'client_id' => ['nullable', 'exists:clients,id'],
        ]);

        return ChambreResource::collection($this->reservations->availableRooms($data));
    }
}
