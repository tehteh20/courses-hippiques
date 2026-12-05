<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Hippodrome extends Model
{
    protected $fillable = ['nom', 'ville', 'type_piste'];

    public function reunions(): HasMany
    {
        return $this->hasMany(Reunion::class);
    }
}
