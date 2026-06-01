<?php

namespace App\Services;

use App\Models\Chambre;
use App\Models\Client;
use App\Models\Reservation;
use App\Models\StaffTask;
use App\Models\User;
use App\Repositories\ChambreRepository;
use App\Repositories\ReservationRepository;
use Carbon\Carbon;
use Illuminate\Validation\ValidationException;

class ReservationService extends CrudService
{
    public function __construct(
        protected ReservationRepository $reservations,
        protected ChambreRepository $chambres,
        protected TarifService $tarifs,
    ) {
        parent::__construct($reservations);
    }

    public function create(array $data)
    {
        $room = $this->resolveRoom($data);
        $data['chambre_id'] = $room->id;
        $data['numero_reservation'] = $data['numero_reservation'] ?? $this->generateNumber();
        $data['montant_total'] = $this->calculateTotal($room, $data['date_arrivee'], $data['date_depart']);

        $reservation = parent::create($data);

        return $reservation->load(['client', 'chambre', 'paiements']);
    }

    public function update(int $id, array $data)
    {
        $current = $this->reservations->find($id);

        if (array_intersect(['chambre_id', 'date_arrivee', 'date_depart', 'nombre_personnes', 'client_id'], array_keys($data))) {
            $base = array_merge($current->toArray(), $data);
            $room = $this->resolveRoom($base, $current->id);
            $data['chambre_id'] = $room->id;
            $data['montant_total'] = $this->calculateTotal($room, $base['date_arrivee'], $base['date_depart']);
        }

        $reservation = parent::update($id, $data);

        return $reservation->load(['client', 'chambre', 'paiements']);
    }

    public function cancel(int $id): Reservation
    {
        $reservation = $this->reservations->find($id);

        if ($reservation->statut === Reservation::STATUS_TERMINEE) {
            throw ValidationException::withMessages(['statut' => 'Une reservation terminee ne peut pas etre annulee.']);
        }

        $wasInStay = $reservation->statut === Reservation::STATUS_SEJOUR;
        $reservation = $this->reservations->update($id, ['statut' => Reservation::STATUS_ANNULEE]);

        if ($wasInStay) {
            $reservation->chambre?->update(['statut' => Chambre::STATUS_DISPONIBLE]);
        }

        return $reservation->load(['client', 'chambre']);
    }

    public function confirm(int $id): Reservation
    {
        $reservation = $this->reservations->find($id);

        if ($reservation->statut !== Reservation::STATUS_ATTENTE) {
            throw ValidationException::withMessages(['statut' => 'Seules les reservations en attente peuvent etre confirmees.']);
        }

        return $this->reservations
            ->update($id, ['statut' => Reservation::STATUS_CONFIRMEE])
            ->load(['client', 'chambre', 'paiements']);
    }

    public function checkIn(int $id): Reservation
    {
        $reservation = $this->reservations->find($id)->load('chambre');

        if ($reservation->statut !== Reservation::STATUS_CONFIRMEE) {
            throw ValidationException::withMessages(['statut' => 'Confirmez la reservation avant le check-in.']);
        }

        if (! $reservation->chambre) {
            throw ValidationException::withMessages(['chambre_id' => 'Aucune chambre n est associee a cette reservation.']);
        }

        if (in_array($reservation->chambre->statut, [Chambre::STATUS_MAINTENANCE, Chambre::STATUS_MENAGE], true)) {
            throw ValidationException::withMessages(['chambre_id' => 'La chambre n est pas prete pour le check-in.']);
        }

        $reservation->chambre->update(['statut' => Chambre::STATUS_OCCUPEE]);

        return $this->reservations
            ->update($id, ['statut' => Reservation::STATUS_SEJOUR])
            ->load(['client', 'chambre', 'paiements']);
    }

    public function checkOut(int $id): Reservation
    {
        $reservation = $this->reservations->find($id)->load(['chambre', 'paiements']);

        if ($reservation->statut !== Reservation::STATUS_SEJOUR) {
            throw ValidationException::withMessages(['statut' => 'Le check-out est disponible uniquement apres le check-in.']);
        }

        $paidTotal = (float) $reservation->paiements()
            ->where('statut', 'payee')
            ->sum('montant');

        if ($paidTotal < (float) $reservation->montant_total) {
            throw ValidationException::withMessages([
                'facture' => 'La facture doit etre payee avant le check-out.',
            ]);
        }

        $reservation->chambre?->update(['statut' => Chambre::STATUS_MENAGE]);
        $this->createCheckoutCleaningTask($reservation);

        return $this->reservations
            ->update($id, ['statut' => Reservation::STATUS_TERMINEE])
            ->load(['client', 'chambre', 'paiements']);
    }

    public function availableRooms(array $data)
    {
        $client = ! empty($data['client_id']) ? Client::find($data['client_id']) : null;
        $floor = $client?->isSenior() ? 1 : null;

        return $this->chambres->availableBetween(
            Carbon::parse($data['date_arrivee'])->toDateString(),
            Carbon::parse($data['date_depart'])->toDateString(),
            $data['nombre_personnes'] ?? null,
            $floor,
        );
    }

    private function resolveRoom(array $data, ?int $ignoreReservationId = null): Chambre
    {
        $arrival = Carbon::parse($data['date_arrivee'])->toDateString();
        $departure = Carbon::parse($data['date_depart'])->toDateString();
        $client = ! empty($data['client_id']) ? Client::find($data['client_id']) : null;

        if (! empty($data['chambre_id'])) {
            $room = Chambre::query()->findOrFail($data['chambre_id']);
            $conflict = Reservation::query()
                ->where('chambre_id', $room->id)
                ->whereIn('statut', [Reservation::STATUS_CONFIRMEE, Reservation::STATUS_ATTENTE, Reservation::STATUS_SEJOUR])
                ->when($ignoreReservationId, fn ($query) => $query->whereKeyNot($ignoreReservationId))
                ->where('date_arrivee', '<', $departure)
                ->where('date_depart', '>', $arrival)
                ->exists();

            if ($room->statut === Chambre::STATUS_MAINTENANCE || $conflict) {
                throw ValidationException::withMessages(['chambre_id' => 'La chambre selectionnee n est pas disponible pour cette periode.']);
            }

            if ($client?->isSenior() && (int) $room->etage !== 1) {
                throw ValidationException::withMessages(['chambre_id' => 'Pour un client de plus de 60 ans, choisissez une chambre disponible au premier etage.']);
            }

            if ((int) $room->capacite < (int) ($data['nombre_personnes'] ?? 1)) {
                throw ValidationException::withMessages(['chambre_id' => 'La capacite de cette chambre est insuffisante.']);
            }

            return $room;
        }

        $room = $this->availableRooms($data)->first();

        if (! $room) {
            throw ValidationException::withMessages(['chambre_id' => 'Aucune chambre disponible pour cette periode.']);
        }

        return $room;
    }

    private function calculateTotal(Chambre $room, string $arrival, string $departure): float
    {
        $start = Carbon::parse($arrival);
        $end = Carbon::parse($departure);
        $total = 0;

        for ($date = $start->copy(); $date->lt($end); $date->addDay()) {
            $total += $this->tarifs->priceForRoom($room->type, $date->toDateString(), (float) $room->prix_par_nuit);
        }

        return round($total, 2);
    }

    private function createCheckoutCleaningTask(Reservation $reservation): void
    {
        if (! $reservation->chambre) {
            return;
        }

        $hasOpenTask = StaffTask::query()
            ->where('type', 'menage')
            ->where('chambre_id', $reservation->chambre->id)
            ->whereIn('statut', ['a faire', 'en cours'])
            ->exists();

        if ($hasOpenTask) {
            return;
        }

        $housekeeperId = User::query()
            ->whereHas('roles', fn ($query) => $query->where('slug', 'femme de menage'))
            ->orderBy('id')
            ->value('id');

        StaffTask::create([
            'titre' => 'Menage chambre '.$reservation->chambre->numero,
            'description' => 'Nettoyage automatique apres check-out de la reservation '.$reservation->numero_reservation.'.',
            'type' => 'menage',
            'chambre_id' => $reservation->chambre->id,
            'assigned_to' => $housekeeperId,
            'assigned_by' => null,
            'statut' => 'a faire',
            'priorite' => 'normale',
            'date_echeance' => now()->toDateString(),
        ]);
    }

    private function generateNumber(): string
    {
        return 'RES-'.now()->format('YmdHis').'-'.random_int(100, 999);
    }
}
