<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Jockey extends Model
{
    protected $fillable = ['nom', 'prenom', 'numero_licence', 'poids', 'date_naissance', 'user_id'];

    protected function casts(): array
    {
        return [
            'poids' => 'float',
            'date_naissance' => 'date:Y-m-d',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function participations(): HasMany
    {
        return $this->hasMany(Participation::class);
    }

    public function nombreVictoires(): int
    {
        return $this->participations()->where('rang', 1)->count();
    }
}
