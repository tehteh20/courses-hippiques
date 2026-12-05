<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Classe d'association Course <-> Cheval
        Schema::create('participations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained('courses')->cascadeOnDelete();
            $table->foreignId('cheval_id')->constrained('chevaux')->cascadeOnDelete();
            $table->foreignId('jockey_id')->nullable()->constrained('jockeys')->nullOnDelete();
            $table->unsignedTinyInteger('numero')->nullable(); // dossard
            $table->decimal('poids_porte', 4, 1)->nullable();
            $table->enum('statut', ['ENGAGE', 'REFUSE', 'PARTANT', 'NON_PARTANT', 'ARRIVE', 'NON_CLASSE', 'DISQUALIFIE'])->default('ENGAGE');
            $table->unsignedTinyInteger('rang')->nullable();
            $table->decimal('temps_realise', 6, 2)->nullable(); // en secondes
            $table->decimal('gain', 10, 2)->default(0); // RG10
            $table->timestamps();

            $table->unique(['course_id', 'cheval_id']);
            $table->unique(['course_id', 'jockey_id']); // RG8
            $table->unique(['course_id', 'numero']);    // RG8
            $table->unique(['course_id', 'rang']);      // RG9
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('participations');
    }
};
