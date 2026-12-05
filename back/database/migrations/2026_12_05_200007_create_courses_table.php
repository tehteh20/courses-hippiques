<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('reunion_id')->constrained('reunions')->cascadeOnDelete(); // composition
            $table->unsignedTinyInteger('numero');
            $table->string('nom', 150);
            $table->time('heure_depart');
            $table->enum('discipline', ['PLAT', 'TROT_ATTELE', 'TROT_MONTE', 'OBSTACLE']);
            $table->unsignedSmallInteger('distance'); // en mètres
            $table->decimal('allocation', 10, 2); // en dirhams
            $table->unsignedTinyInteger('age_min'); // RG5
            $table->unsignedTinyInteger('age_max'); // RG5
            $table->unsignedTinyInteger('nb_max_partants'); // RG6
            $table->enum('statut', ['PROGRAMMEE', 'CLOTUREE', 'TERMINEE', 'ANNULEE'])->default('PROGRAMMEE');
            $table->timestamps();

            $table->unique(['reunion_id', 'numero']); // RG2
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};
