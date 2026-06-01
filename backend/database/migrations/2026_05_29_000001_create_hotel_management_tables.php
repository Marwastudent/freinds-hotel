<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('permissions', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('permission_role', function (Blueprint $table) {
            $table->foreignId('permission_id')->constrained()->cascadeOnDelete();
            $table->foreignId('role_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->primary(['permission_id', 'role_id']);
        });

        Schema::create('role_user', function (Blueprint $table) {
            $table->foreignId('role_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->primary(['role_id', 'user_id']);
        });

        Schema::create('clients', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('prenom');
            $table->string('telephone')->nullable();
            $table->string('email')->nullable()->index();
            $table->text('adresse')->nullable();
            $table->string('piece_identite')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('chambres', function (Blueprint $table) {
            $table->id();
            $table->string('numero')->unique();
            $table->string('type')->index();
            $table->decimal('prix_par_nuit', 10, 2);
            $table->string('statut')->default('disponible')->index();
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('capacite')->default(1);
            $table->timestamps();
        });

        Schema::create('tarifs', function (Blueprint $table) {
            $table->id();
            $table->string('type_chambre')->index();
            $table->string('saison')->index();
            $table->date('date_debut');
            $table->date('date_fin');
            $table->decimal('prix_base', 10, 2);
            $table->decimal('prix_final', 10, 2);
            $table->decimal('reduction_pourcentage', 5, 2)->default(0);
            $table->boolean('actif')->default(true)->index();
            $table->timestamps();
            $table->index(['type_chambre', 'date_debut', 'date_fin']);
        });

        Schema::create('promotions', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('code')->nullable()->unique();
            $table->text('description')->nullable();
            $table->string('type_reduction')->default('pourcentage');
            $table->decimal('valeur_reduction', 10, 2);
            $table->date('date_debut');
            $table->date('date_fin');
            $table->boolean('actif')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->string('numero_reservation')->unique();
            $table->foreignId('client_id')->constrained()->restrictOnDelete();
            $table->foreignId('chambre_id')->nullable()->constrained('chambres')->nullOnDelete();
            $table->date('date_arrivee')->index();
            $table->date('date_depart')->index();
            $table->unsignedSmallInteger('nombre_personnes');
            $table->string('statut')->default('en attente')->index();
            $table->decimal('montant_total', 10, 2)->default(0);
            $table->timestamps();
            $table->index(['chambre_id', 'date_arrivee', 'date_depart']);
        });

        Schema::create('paiements', function (Blueprint $table) {
            $table->id();
            $table->string('reference_paiement')->unique();
            $table->foreignId('reservation_id')->constrained()->cascadeOnDelete();
            $table->decimal('montant', 10, 2);
            $table->date('date_paiement');
            $table->string('statut')->default('non payee')->index();
            $table->string('mode_paiement')->index();
            $table->timestamps();
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action')->index();
            $table->string('entity_type')->nullable();
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->json('metadata')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('paiements');
        Schema::dropIfExists('reservations');
        Schema::dropIfExists('promotions');
        Schema::dropIfExists('tarifs');
        Schema::dropIfExists('chambres');
        Schema::dropIfExists('clients');
        Schema::dropIfExists('role_user');
        Schema::dropIfExists('permission_role');
        Schema::dropIfExists('permissions');
        Schema::dropIfExists('roles');
    }
};
