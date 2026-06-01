<?php

namespace App\Services;

use App\Models\Chambre;
use App\Repositories\ChambreRepository;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class ChambreService extends CrudService
{
    public function __construct(protected ChambreRepository $chambres)
    {
        parent::__construct($chambres);
    }

    public function create(array $data)
    {
        $data = $this->prepareRoomData($data);
        $data['numero'] = $data['numero'] ?? $this->generateRoomNumber((int) ($data['etage'] ?? 1));

        return parent::create($data);
    }

    public function update(int $id, array $data)
    {
        $room = $this->chambres->find($id);
        $data = $this->prepareRoomData($data, $room);

        return parent::update($id, $data);
    }

    public function delete(int $id): void
    {
        $room = $this->chambres->find($id);
        if ($room->image_path) {
            Storage::disk('public')->delete($room->image_path);
        }

        parent::delete($id);
    }

    public function available(array $data)
    {
        return $this->chambres->availableBetween($data['date_arrivee'], $data['date_depart'], $data['nombre_personnes'] ?? null);
    }

    private function prepareRoomData(array $data, ?Chambre $existingRoom = null): array
    {
        if (($data['image'] ?? null) instanceof UploadedFile) {
            if ($existingRoom?->image_path) {
                Storage::disk('public')->delete($existingRoom->image_path);
            }

            $data['image_path'] = $data['image']->store('chambres', 'public');
        }

        unset($data['image']);

        if (array_key_exists('equipements', $data)) {
            $data['equipements'] = $this->normalizeEquipments($data['equipements']);
        }

        return $data;
    }

    private function normalizeEquipments(mixed $equipments): array
    {
        if (is_array($equipments)) {
            return array_values(array_filter(array_map('trim', $equipments)));
        }

        if (is_string($equipments)) {
            return array_values(array_filter(array_map('trim', explode(',', $equipments))));
        }

        return [];
    }

    private function generateRoomNumber(int $floor): string
    {
        $floor = max(0, $floor);
        $prefix = str_pad((string) $floor, 2, '0', STR_PAD_LEFT);
        $count = Chambre::query()->where('etage', $floor)->count() + 1;

        do {
            $number = $prefix.str_pad((string) $count, 2, '0', STR_PAD_LEFT);
            $count++;
        } while (Chambre::where('numero', $number)->exists());

        return $number;
    }
}
