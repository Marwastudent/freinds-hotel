<?php

namespace App\Services;

use App\Models\Chambre;
use App\Models\Client;
use App\Models\Paiement;
use App\Models\Reservation;

class ReportService
{
    public function data(string $type): array
    {
        return match ($type) {
            'reservations' => Reservation::with(['client', 'chambre'])->latest()->get()->toArray(),
            'paiements' => Paiement::with('reservation.client')->latest()->get()->toArray(),
            'chambres' => Chambre::latest()->get()->toArray(),
            'clients' => Client::withCount('reservations')->latest()->get()->toArray(),
            default => [],
        };
    }

    public function csv(array $rows): string
    {
        $handle = fopen('php://temp', 'r+');
        $rows = array_map(fn ($row) => $this->exportRow($row), $rows);

        if ($rows !== []) {
            fputcsv($handle, array_keys($rows[0]));
        }

        foreach ($rows as $row) {
            fputcsv($handle, $row);
        }

        rewind($handle);

        return (string) stream_get_contents($handle);
    }

    private function exportRow(array $row): array
    {
        if (array_key_exists('numero_reservation', $row)) {
            $client = $row['client'] ?? [];
            $room = $row['chambre'] ?? [];

            return [
                'Numero reservation' => $row['numero_reservation'] ?? '-',
                'Client' => trim(($client['prenom'] ?? '').' '.($client['nom'] ?? '')),
                'Telephone client' => $client['telephone'] ?? '-',
                'Chambre' => $room['numero'] ?? '-',
                'Type chambre' => $room['type'] ?? '-',
                'Date arrivee' => $this->dateOnly($row['date_arrivee'] ?? null),
                'Date depart' => $this->dateOnly($row['date_depart'] ?? null),
                'Personnes' => $row['nombre_personnes'] ?? 0,
                'Statut' => $row['statut'] ?? '-',
                'Montant total MAD' => $row['montant_total'] ?? 0,
            ];
        }

        if (array_key_exists('reference_paiement', $row)) {
            $reservation = $row['reservation'] ?? [];
            $client = $reservation['client'] ?? [];

            return [
                'Reference facture' => $row['reference_paiement'] ?? '-',
                'Reservation' => $reservation['numero_reservation'] ?? $row['reservation_id'] ?? '-',
                'Client' => trim(($client['prenom'] ?? '').' '.($client['nom'] ?? '')),
                'Date facture' => $this->dateOnly($row['date_paiement'] ?? null),
                'Mode facture' => $row['mode_paiement'] ?? '-',
                'Statut' => $row['statut'] ?? '-',
                'Montant MAD' => $row['montant'] ?? 0,
            ];
        }

        if (array_key_exists('numero', $row) && array_key_exists('prix_par_nuit', $row)) {
            return [
                'Numero' => $row['numero'] ?? '-',
                'Type' => $row['type'] ?? '-',
                'Statut' => $row['statut'] ?? '-',
                'Capacite' => $row['capacite'] ?? 0,
                'Etage' => $row['etage'] ?? '-',
                'Lits' => $row['nombre_lits'] ?? '-',
                'Vue' => $row['vue'] ?? '-',
                'Prix par nuit MAD' => $row['prix_par_nuit'] ?? 0,
            ];
        }

        if (array_key_exists('nom', $row) && array_key_exists('prenom', $row)) {
            return [
                'Nom' => trim(($row['prenom'] ?? '').' '.($row['nom'] ?? '')),
                'Date naissance' => $this->dateOnly($row['date_naissance'] ?? null),
                'Telephone' => $row['telephone'] ?? '-',
                'Email' => $row['email'] ?? '-',
                'Adresse' => $row['adresse'] ?? '-',
                'Piece identite' => $row['piece_identite'] ?? '-',
                'Reservations' => $row['reservations_count'] ?? 0,
            ];
        }

        return $this->flatten($row);
    }

    private function dateOnly(mixed $value): string
    {
        return $value ? substr((string) $value, 0, 10) : '-';
    }

    private function flatten(array $row, string $prefix = ''): array
    {
        $flat = [];

        foreach ($row as $key => $value) {
            $name = $prefix ? $prefix.'.'.$key : (string) $key;

            if (is_array($value)) {
                $flat += $this->flatten($value, $name);
                continue;
            }

            $flat[$name] = $value;
        }

        return $flat;
    }

}
