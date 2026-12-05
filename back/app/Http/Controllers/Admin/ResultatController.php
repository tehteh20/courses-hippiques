<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Services\ResultatService;
use Illuminate\Http\Request;

class ResultatController extends Controller
{
    public function __construct(private ResultatService $service) {}

    // POST /api/admin/courses/{course}/resultats
    // { resultats: [ { participation_id, statut, rang, temps_realise }, ... ] }
    public function store(Request $request, Course $course)
    {
        $data = $request->validate([
            'resultats' => 'required|array|min:1',
            'resultats.*.participation_id' => 'required|integer',
            'resultats.*.statut' => 'required|in:ARRIVE,NON_CLASSE,DISQUALIFIE',
            'resultats.*.rang' => 'nullable|required_if:resultats.*.statut,ARRIVE|integer|min:1',
            'resultats.*.temps_realise' => 'nullable|numeric|min:0',
        ]);

        return $this->service->saisir($course, $data['resultats']);
    }
}
