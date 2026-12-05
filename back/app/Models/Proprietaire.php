<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Proprietaire extends Model
{
    protected $fillable = ['nom', 'prenom', 'telephone', 'adresse', 'user_id'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function chevaux(): HasMany
    {
        return $this->hasMany(Cheval::class);
    }

    // Somme des gains de tous ses chevaux (RG10 : le gain va au propriétaire)
    public function gainsTotaux(): float
    {
        return (float) Participation::whereIn('cheval_id', $this->chevaux()->pluck('id'))->sum('gain');
    }
}
