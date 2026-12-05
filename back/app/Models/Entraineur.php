<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Entraineur extends Model
{
    protected $table = 'entraineurs';

    protected $fillable = ['nom', 'prenom', 'telephone'];

    public function chevaux(): HasMany
    {
        return $this->hasMany(Cheval::class);
    }
}
