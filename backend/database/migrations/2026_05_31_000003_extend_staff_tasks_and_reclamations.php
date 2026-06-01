<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('staff_tasks', function (Blueprint $table) {
            $table->string('type')->default('menage')->index()->after('description');
        });

        Schema::table('reclamations', function (Blueprint $table) {
            $table->foreignId('created_by')->nullable()->after('assigned_to')->constrained('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('reclamations', function (Blueprint $table) {
            $table->dropConstrainedForeignId('created_by');
        });

        Schema::table('staff_tasks', function (Blueprint $table) {
            $table->dropColumn('type');
        });
    }
};
