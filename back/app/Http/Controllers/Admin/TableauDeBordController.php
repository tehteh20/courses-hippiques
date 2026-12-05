<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Cheval;
use App\Models\Course;
use App\Models\Jockey;
use App\Models\Participation;
use App\Models\Proprietaire;

// GET /api/admin/tableau-de-bord : ce que l'administrateur doit traiter + quelques chiffres.
// Contrôleur "invocable" : une seule action, la méthode __invoke.
class TableauDeBordController extends Controller
{
    public function __invoke()
    {
        // Courses programmées qui ont des engagements en attente de validation
        $aValider = Course::where('statut', Course::PROGRAMMEE)
            ->whereHas('participations', fn ($q) => $q->where('statut', Participation::ENGAGE))
            ->withCount(['participations as en_attente' => fn ($q) => $q->where('statut', Participation::ENGAGE)])
            ->with('reunion.hippodrome')
            ->get();

        // Courses programmées dont la réunion a lieu dans les 2 prochains jours : il faut clôturer
        $aCloturer = Course::where('statut', Course::PROGRAMMEE)
            ->whereHas('reunion', fn ($q) => $q->whereDate('date', '<=', now()->addDays(2)->toDateString()))
            ->with('reunion.hippodrome')
            ->get();

        // Courses clôturées : l'arrivée doit être saisie
        $aSaisir = Course::where('statut', Course::CLOTUREE)->with('reunion.hippodrome')->get();

        return [
            'chiffres' => [
                'engagements_en_attente' => (int) $aValider->sum('en_attente'),
                'courses_a_cloturer' => $aCloturer->count(),
                'resultats_a_saisir' => $aSaisir->count(),
                'chevaux' => Cheval::count(),
                'proprietaires' => Proprietaire::count(),
                'jockeys' => Jockey::count(),
                'gains_distribues' => (float) Participation::sum('gain'),
            ],
            'a_valider' => $aValider->values(),
            'a_cloturer' => $aCloturer->values(),
            'a_saisir' => $aSaisir->values(),
        ];
    }
}
