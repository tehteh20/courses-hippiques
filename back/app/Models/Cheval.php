<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cheval extends Model
{
    // Laravel mettrait "chevals" (pluriel anglais) : on donne le vrai nom de la table
    protected $table = 'chevaux';

    protected $fillable = ['nom', 'date_naissance', 'sexe', 'race', 'robe', 'proprietaire_id', 'entraineur_id'];

    protected function casts(): array
    {
        return ['date_naissance' => 'date:Y-m-d'];
    }

    public function proprietaire(): BelongsTo
    {
        return $this->belongsTo(Proprietaire::class);
    }

    public function entraineur(): BelongsTo
    {
        return $this->belongsTo(Entraineur::class);
    }

    public function participations(): HasMany
    {
        return $this->hasMany(Participation::class);
    }

    public function courses(): BelongsToMany
    {
        return $this->belongsToMany(Course::class, 'participations')
            ->withPivot('numero', 'statut', 'rang', 'gain');
    }

    // RG5 : âge = année de la course - année de naissance
    public function age(Carbon|string $date): int
    {
        return Carbon::parse($date)->year - $this->date_naissance->year;
    }
}
