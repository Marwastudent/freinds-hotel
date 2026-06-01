<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ActivityController;
use App\Http\Controllers\Api\ChambreController;
use App\Http\Controllers\Api\ClientPortalController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PaiementController;
use App\Http\Controllers\Api\PersonnelController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\PromotionController;
use App\Http\Controllers\Api\ReclamationController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\StaffTaskController;
use App\Http\Controllers\Api\TarifController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
});

Route::get('public/chambres', [ChambreController::class, 'publicIndex']);
Route::get('public/chambres/{chambre}/image', [ChambreController::class, 'image'])->name('public.chambres.image');

Route::middleware(['auth:sanctum', 'activity'])->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('profile', [ProfileController::class, 'show']);
    Route::put('profile', [ProfileController::class, 'update']);

    Route::get('dashboard', DashboardController::class)
        ->middleware('role:administrateur,receptionniste,chef personnel,client,gestionnaire,comptable');
    Route::get('notifications', [NotificationController::class, 'index'])
        ->middleware('role:administrateur,receptionniste,chef personnel,technicien,femme de menage,client,gestionnaire,comptable');

    Route::get('chambres/availability', [ChambreController::class, 'availability']);

    Route::middleware('role:administrateur,receptionniste,chef personnel,technicien,femme de menage')->group(function () {
        Route::get('chambres', [ChambreController::class, 'index']);
        Route::get('chambres/{chambre}', [ChambreController::class, 'show']);
        Route::put('chambres/{chambre}', [ChambreController::class, 'update']);
        Route::patch('chambres/{chambre}', [ChambreController::class, 'update']);
    });

    Route::middleware('role:administrateur,receptionniste')->group(function () {
        Route::post('chambres', [ChambreController::class, 'store']);

        Route::get('clients', [ClientController::class, 'index']);
        Route::post('clients', [ClientController::class, 'store']);
        Route::get('clients/{client}', [ClientController::class, 'show']);
        Route::put('clients/{client}', [ClientController::class, 'update']);
        Route::patch('clients/{client}', [ClientController::class, 'update']);

        Route::get('reservations', [ReservationController::class, 'index']);
        Route::post('reservations', [ReservationController::class, 'store']);
        Route::get('reservations/{reservation}', [ReservationController::class, 'show']);
        Route::put('reservations/{reservation}', [ReservationController::class, 'update']);
        Route::patch('reservations/{reservation}', [ReservationController::class, 'update']);
        Route::patch('reservations/{reservation}/cancel', [ReservationController::class, 'cancel']);
        Route::patch('reservations/{reservation}/confirm', [ReservationController::class, 'confirm']);
        Route::patch('reservations/{reservation}/check-in', [ReservationController::class, 'checkIn']);
        Route::patch('reservations/{reservation}/check-out', [ReservationController::class, 'checkOut']);
    });

    Route::middleware('role:administrateur')->group(function () {
        Route::delete('chambres/{chambre}', [ChambreController::class, 'destroy']);
        Route::delete('clients/{client}', [ClientController::class, 'destroy']);
        Route::delete('reservations/{reservation}', [ReservationController::class, 'destroy']);

        Route::apiResource('tarifs', TarifController::class);
        Route::apiResource('promotions', PromotionController::class);
    });

    Route::middleware('role:administrateur,receptionniste')->group(function () {
        Route::get('paiements/{paiement}/invoice', [PaiementController::class, 'invoice']);
        Route::apiResource('paiements', PaiementController::class);
    });

    Route::middleware('role:administrateur,chef personnel,receptionniste')->group(function () {
        Route::apiResource('reclamations', ReclamationController::class);
    });

    Route::middleware('role:administrateur,chef personnel')->group(function () {
        Route::get('personnel/roles', [PersonnelController::class, 'roles']);
        Route::apiResource('personnel', PersonnelController::class);
        Route::get('activity', [ActivityController::class, 'index']);
    });

    Route::apiResource('staff-tasks', StaffTaskController::class)
        ->middleware('role:administrateur,chef personnel,femme de menage,technicien');

    Route::prefix('client-space')->group(function () {
        Route::get('profile', [ClientPortalController::class, 'profile']);
        Route::put('profile', [ClientPortalController::class, 'updateProfile']);
        Route::delete('profile', [ClientPortalController::class, 'deleteProfile']);
        Route::get('reservations', [ClientPortalController::class, 'reservations']);
        Route::post('reservations', [ClientPortalController::class, 'createReservation']);
        Route::patch('reservations/{reservation}/cancel', [ClientPortalController::class, 'cancelReservation']);
        Route::get('paiements', [ClientPortalController::class, 'paiements']);
    });

    Route::get('reports/{type}', [ReportController::class, 'index'])
        ->middleware('role:administrateur,chef personnel,receptionniste');
});
