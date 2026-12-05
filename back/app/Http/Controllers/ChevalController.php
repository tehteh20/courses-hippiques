<?php

namespace App\Http\Controllers;

use App\Models\Cheval;
use App\Models\Participation;

// Pages publiques : liste des chevaux et fiche d'un cheval avec son historique
class ChevalController extends Controller
{
    public function index()
    {
        return Cheval::with(['proprietaire', 'entraineur'])
            ->withSum('participations as gains', 'gain')
            ->withCount(['participations as victoires' => fn ($q) => $q->where('rang', 1)])
            ->orderBy('nom')
            ->get();
    }

    public function show(Cheval $cheval)
    {
        return $cheval->load([
            'proprietaire',
            'entraineur',
            'participations' => fn ($q) => $q
                ->whereNotIn('statut', [Participation::REFUSE])
                ->with(['course.reunion.hippodrome', 'jockey'])
                ->latest('id'),
        ]);
    }
}
