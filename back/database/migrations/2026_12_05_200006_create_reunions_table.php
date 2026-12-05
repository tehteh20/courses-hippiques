<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reunions', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->unsignedTinyInteger('numero');
            $table->foreignId('hippodrome_id')->constrained('hippodromes')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['hippodrome_id', 'date']); // RG1
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reunions');
    }
};
