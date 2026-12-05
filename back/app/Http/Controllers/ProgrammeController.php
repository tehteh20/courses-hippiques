<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Participation;
use App\Models\Reunion;
use Illuminate\Http\Request;

// Pages publiques : programme des réunions et détail d'une course
class ProgrammeController extends Controller
{
    // GET /api/reunions?periode=avenir|passees
    public function reunions(Request $request)
    {
        $periode = $request->query('periode', 'avenir');
        $aujourdhui = now()->toDateString();

        return Reunion::with([
            'hippodrome',
            'courses' => fn ($q) => $q->withCount([
                'participations as nb_partants' => fn ($p) => $p->whereIn('statut', Participation::AU_DEPART),
            ]),
        ])
            ->when($periode === 'avenir', fn ($q) => $q->where('date', '>=', $aujourdhui)->orderBy('date'))
            ->when($periode === 'passees', fn ($q) => $q->where('date', '<', $aujourdhui)->orderByDesc('date'))
            ->get();
    }

    // GET /api/courses/{course}
    public function course(Course $course)
    {
        $course->load('reunion.hippodrome');

        $participations = $course->participations()
            ->with(['cheval.proprietaire', 'jockey'])
            ->where('statut', '!=', Participation::REFUSE)
            ->get()
            // Course terminée : ordre d'arrivée ; sinon : ordre des numéros
            ->sortBy(fn ($p) => $course->statut === Course::TERMINEE
                ? ($p->rang ?? 99)
                : ($p->numero ?? 99))
            ->values();

        $course->setRelation('participations', $participations);
        $course->places_restantes = $course->placesRestantes();

        return $course;
    }
}
