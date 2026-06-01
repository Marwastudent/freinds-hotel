<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Chambre;
use App\Models\Paiement;
use App\Models\Reclamation;
use App\Models\Reservation;
use App\Models\StaffTask;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): array
    {
        if ($request->user()?->hasRole('chef personnel')) {
            return ['data' => $this->chiefPersonnelNotifications()];
        }

        if ($request->user()?->hasRole('femme de menage')) {
            return ['data' => $this->housekeepingNotifications($request)];
        }

        $today = now()->toDateString();

        $items = [];

        $arrivals = Reservation::whereDate('date_arrivee', $today)->count();
        if ($arrivals > 0) {
            $items[] = ['type' => 'reservation', 'tone' => 'success', 'title' => 'Arrivees du jour', 'message' => "{$arrivals} reservation(s) arrivent aujourd hui."];
        }

        $departures = Reservation::whereDate('date_depart', $today)->count();
        if ($departures > 0) {
            $items[] = ['type' => 'reservation', 'tone' => 'warning', 'title' => 'Departs du jour', 'message' => "{$departures} depart(s) a suivre aujourd hui."];
        }

        $maintenance = Chambre::where('statut', Chambre::STATUS_MAINTENANCE)->count();
        if ($maintenance > 0) {
            $items[] = ['type' => 'chambre', 'tone' => 'danger', 'title' => 'Maintenance', 'message' => "{$maintenance} chambre(s) en maintenance."];
        }

        $cleaning = Chambre::where('statut', Chambre::STATUS_MENAGE)->count();
        if ($cleaning > 0) {
            $items[] = ['type' => 'menage', 'tone' => 'warning', 'title' => 'Menage', 'message' => "{$cleaning} chambre(s) a nettoyer."];
        }

        $pendingPayments = Paiement::where('statut', 'en attente')->sum('montant');
        if ($pendingPayments > 0) {
            $items[] = ['type' => 'paiement', 'tone' => 'danger', 'title' => 'Factures non payees', 'message' => number_format((float) $pendingPayments, 2).' MAD a encaisser.'];
        }

        if ($items === []) {
            $items[] = ['type' => 'system', 'tone' => 'success', 'title' => 'Tout est a jour', 'message' => 'Aucune alerte importante pour le moment.'];
        }

        return ['data' => $items];
    }

    private function housekeepingNotifications(Request $request): array
    {
        $items = [];

        $tasks = StaffTask::with('chambre')
            ->where('type', 'menage')
            ->whereIn('statut', ['a faire', 'en cours'])
            ->where(function ($query) use ($request) {
                $query->whereNull('assigned_to')
                    ->orWhere('assigned_to', $request->user()?->id);
            })
            ->latest()
            ->limit(8)
            ->get();

        foreach ($tasks as $task) {
            $room = $task->chambre?->numero ? 'Chambre '.$task->chambre->numero : $task->titre;
            $items[] = [
                'type' => 'menage',
                'tone' => $task->statut === 'en cours' ? 'warning' : 'danger',
                'title' => 'Menage a faire',
                'message' => $room.' - '.$task->statut.'.',
            ];
        }

        if ($items === []) {
            $items[] = ['type' => 'system', 'tone' => 'success', 'title' => 'Tout est a jour', 'message' => 'Aucune chambre a nettoyer pour le moment.'];
        }

        return $items;
    }

    private function chiefPersonnelNotifications(): array
    {
        $items = [];

        $reclamations = Reclamation::with('createdBy')
            ->whereIn('statut', ['ouverte', 'en cours'])
            ->latest()
            ->limit(6)
            ->get();

        foreach ($reclamations as $reclamation) {
            $sender = $reclamation->createdBy?->name ? ' par '.$reclamation->createdBy->name : '';
            $items[] = [
                'type' => 'reclamation',
                'tone' => $reclamation->priorite === 'haute' ? 'danger' : 'warning',
                'title' => 'Reclamation '.$reclamation->statut,
                'message' => "{$reclamation->sujet}{$sender}.",
            ];
        }

        $completedTasks = StaffTask::with(['assignedTo', 'chambre'])
            ->where('statut', 'terminee')
            ->latest('updated_at')
            ->limit(6)
            ->get();

        foreach ($completedTasks as $task) {
            $room = $task->chambre?->numero ? ' - chambre '.$task->chambre->numero : '';
            $worker = $task->assignedTo?->name ? ' par '.$task->assignedTo->name : '';
            $items[] = [
                'type' => 'tache',
                'tone' => 'success',
                'title' => 'Tache terminee',
                'message' => "{$task->titre}{$room}{$worker}.",
            ];
        }

        if ($items === []) {
            $items[] = ['type' => 'system', 'tone' => 'success', 'title' => 'Tout est a jour', 'message' => 'Aucune reclamation ni tache terminee a signaler.'];
        }

        return $items;
    }
}
