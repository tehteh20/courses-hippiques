<?php

namespace App\Http\Controllers;

use App\Models\Cheval;
use App\Models\Jockey;
use App\Models\Participation;

class ClassementController extends Controller
{
    // Classement des chevaux par gains cumulés
    public function chevaux()
    {
        return Cheval::with('proprietaire')
            ->withSum('participations as gains', 'gain')
            ->withCount([
                'participations as victoires' => fn ($q) => $q->where('rang', 1),
                'participations as courses_courues' => fn ($q) => $q->whereIn('statut', [
                    Participation::ARRIVE, Participation::NON_CLASSE, Participation::DISQUALIFIE,
                ]),
            ])
            ->orderByDesc('gains')
            ->orderByDesc('victoires')
            ->get();
    }

    // Classement des jockeys par nombre de victoires
    public function jockeys()
    {
        return Jockey::withCount([
            'participations as victoires' => fn ($q) => $q->where('rang', 1),
            'participations as podiums' => fn ($q) => $q->whereBetween('rang', [1, 3]),
            'participations as montes' => fn ($q) => $q->whereIn('statut', [
                Participation::ARRIVE, Participation::NON_CLASSE, Participation::DISQUALIFIE,
            ]),
        ])
            ->withSum('participations as gains', 'gain')
            ->orderByDesc('victoires')
            ->orderByDesc('podiums')
            ->get();
    }
}
