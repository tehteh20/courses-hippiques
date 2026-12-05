<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Participation;
use App\Services\EngagementService;
use Illuminate\Http\Request;

// L'administrateur traite les engagements d'une course
class ParticipationController extends Controller
{
    public function __construct(private EngagementService $service) {}

    // GET /api/admin/courses/{course}/participations
    public function index(Course $course)
    {
        $course->load('reunion.hippodrome');
        $course->places_restantes = $course->placesRestantes();

        return [
            'course' => $course,
            'participations' => $course->participations()
                ->with(['cheval.proprietaire', 'jockey'])
                ->orderByRaw('numero IS NULL, numero')
                ->get(),
        ];
    }

    // POST /api/admin/participations/{participation}/valider
    public function valider(Request $request, Participation $participation)
    {
        $data = $request->validate([
            'numero' => 'required|integer|min:1|max:30',
            'jockey_id' => 'required|exists:jockeys,id',
            'poids_porte' => 'nullable|numeric|between:40,80',
        ]);

        return $this->service->valider(
            $participation,
            (int) $data['numero'],
            (int) $data['jockey_id'],
            isset($data['poids_porte']) ? (float) $data['poids_porte'] : null,
        )->load('cheval', 'jockey');
    }

    // POST /api/admin/participations/{participation}/refuser
    public function refuser(Participation $participation)
    {
        return $this->service->refuserEngagement($participation);
    }
}
