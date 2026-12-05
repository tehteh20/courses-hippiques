<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

// Classe d'association entre Course et Cheval
class Participation extends Model
{
    public const ENGAGE = 'ENGAGE';
    public const REFUSE = 'REFUSE';
    public const PARTANT = 'PARTANT';
    public const NON_PARTANT = 'NON_PARTANT';
    public const ARRIVE = 'ARRIVE';
    public const NON_CLASSE = 'NON_CLASSE';
    public const DISQUALIFIE = 'DISQUALIFIE';

    // Statuts d'un cheval qui a pris (ou va prendre) le départ : avant l'arrivée PARTANT, après ARRIVE / NON_CLASSE / DISQUALIFIE
    public const AU_DEPART = [self::PARTANT, self::ARRIVE, self::NON_CLASSE, self::DISQUALIFIE];

    // RG10 : part de l'allocation pour les rangs 1 à 5
    public const REPARTITION = [1 => 0.50, 2 => 0.20, 3 => 0.15, 4 => 0.10, 5 => 0.05];

    protected $fillable = [
        'course_id', 'cheval_id', 'jockey_id', 'numero', 'poids_porte',
        'statut', 'rang', 'temps_realise', 'gain',
    ];

    protected function casts(): array
    {
        return [
            'numero' => 'integer',
            'rang' => 'integer',
            'poids_porte' => 'float',
            'temps_realise' => 'float',
            'gain' => 'float',
        ];
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function cheval(): BelongsTo
    {
        return $this->belongsTo(Cheval::class);
    }

    public function jockey(): BelongsTo
    {
        return $this->belongsTo(Jockey::class);
    }

    public function calculerGain(float $allocation): float
    {
        if ($this->statut !== self::ARRIVE || $this->rang === null) {
            return 0;
        }

        return round($allocation * (self::REPARTITION[$this->rang] ?? 0), 2);
    }
}
