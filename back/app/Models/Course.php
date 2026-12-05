<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Course extends Model
{
    public const PROGRAMMEE = 'PROGRAMMEE';
    public const CLOTUREE = 'CLOTUREE';
    public const TERMINEE = 'TERMINEE';
    public const ANNULEE = 'ANNULEE';

    protected $fillable = [
        'reunion_id', 'numero', 'nom', 'heure_depart', 'discipline', 'distance',
        'allocation', 'age_min', 'age_max', 'nb_max_partants', 'statut',
    ];

    protected function casts(): array
    {
        return ['allocation' => 'float'];
    }

    public function reunion(): BelongsTo
    {
        return $this->belongsTo(Reunion::class);
    }

    public function participations(): HasMany
    {
        return $this->hasMany(Participation::class);
    }

    public function chevaux(): BelongsToMany
    {
        return $this->belongsToMany(Cheval::class, 'participations')
            ->withPivot('numero', 'statut', 'rang', 'gain');
    }

    public function nombrePartants(): int
    {
        return $this->participations()->whereIn('statut', Participation::AU_DEPART)->count();
    }

    // RG6
    public function placesRestantes(): int
    {
        return max(0, $this->nb_max_partants - $this->nombrePartants());
    }
}
