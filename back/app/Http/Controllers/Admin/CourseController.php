<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Participation;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CourseController extends Controller
{
    public function store(Request $request)
    {
        return response()->json(Course::create($this->valider($request)), 201);
    }

    public function update(Request $request, Course $course)
    {
        if ($course->statut !== Course::PROGRAMMEE) {
            return response()->json(['message' => 'Seule une course programmée peut être modifiée.'], 422);
        }
        $course->update($this->valider($request, $course));

        return $course;
    }

    public function destroy(Course $course)
    {
        if ($course->participations()->exists()) {
            return response()->json(['message' => 'Cette course a des engagements : annulez-la plutôt.'], 422);
        }
        $course->delete();

        return response()->noContent();
    }

    // PROGRAMMEE -> CLOTUREE : la liste des partants est figée,
    // les engagements jamais validés passent en REFUSE
    public function cloturer(Course $course)
    {
        if ($course->statut !== Course::PROGRAMMEE) {
            return response()->json(['message' => 'Seule une course programmée peut être clôturée.'], 422);
        }
        $course->participations()->where('statut', Participation::ENGAGE)->update(['statut' => Participation::REFUSE]);
        $course->update(['statut' => Course::CLOTUREE]);

        return $course;
    }

    // RG11 : PROGRAMMEE ou CLOTUREE -> ANNULEE
    public function annuler(Course $course)
    {
        if (! in_array($course->statut, [Course::PROGRAMMEE, Course::CLOTUREE], true)) {
            return response()->json(['message' => 'Une course terminée ne peut pas être annulée.'], 422);
        }
        $course->update(['statut' => Course::ANNULEE]);

        return $course;
    }

    private function valider(Request $request, ?Course $c = null): array
    {
        return $request->validate([
            'reunion_id' => 'required|exists:reunions,id',
            // RG2 : numéro unique dans la réunion
            'numero' => [
                'required', 'integer', 'min:1', 'max:20',
                Rule::unique('courses', 'numero')
                    ->where('reunion_id', $request->input('reunion_id'))
                    ->ignore($c?->id),
            ],
            'nom' => 'required|string|max:150',
            'heure_depart' => 'required|date_format:H:i',
            'discipline' => 'required|in:PLAT,TROT_ATTELE,TROT_MONTE,OBSTACLE',
            'distance' => 'required|integer|between:800,7000',
            'allocation' => 'required|numeric|min:0',
            'age_min' => 'required|integer|between:2,15',
            'age_max' => 'required|integer|between:2,15|gte:age_min',
            'nb_max_partants' => 'required|integer|between:2,30',
        ], ['numero.unique' => 'Ce numéro de course existe déjà dans la réunion (RG2).']);
    }
}
