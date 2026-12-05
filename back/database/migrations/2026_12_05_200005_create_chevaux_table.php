<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('chevaux', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 100)->unique();
            $table->date('date_naissance');
            $table->enum('sexe', ['MALE', 'FEMELLE', 'HONGRE']);
            $table->enum('race', ['PUR_SANG_ARABE', 'PUR_SANG_ANGLAIS', 'TROTTEUR']);
            $table->string('robe', 30)->nullable();
            $table->foreignId('proprietaire_id')->constrained('proprietaires')->cascadeOnDelete(); // RG3
            $table->foreignId('entraineur_id')->nullable()->constrained('entraineurs')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('chevaux');
    }
};
