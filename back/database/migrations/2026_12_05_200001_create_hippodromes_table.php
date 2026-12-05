<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hippodromes', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 100)->unique();
            $table->string('ville', 100);
            $table->enum('type_piste', ['GAZON', 'SABLE']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hippodromes');
    }
};
