<?php

namespace App\Http\Controllers\Proprietaire;

use App\Http\Controllers\Controller;
use App\Models\Cheval;
use App\Models\Course;
use App\Models\Participation;
use App\Services\EngagementService;
use Illuminate\Http\Request;

class EngagementController extends Controller
{
    public function __construct(private EngagementService $service) {}

    // Tous les engagements des chevaux du propriétaire connecté
    public function index(Request $request)
    {
        $ids = $request->user()->proprietaire->chevaux()->pluck('id');

        return Participation::whereIn('cheval_id', $ids)
            ->with(['cheval', 'jockey', 'course.reunion.hippodrome'])
            ->latest('id')
            ->get();
    }

    // POST /api/engagements { course_id, cheval_id }
    public function store(Request $request)
    {
        $data = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'cheval_id' => 'required|exists:chevaux,id',
        ]);

        $participation = $this->service->engager(
            $request->user()->proprietaire,
            Course::findOrFail($data['course_id']),
            Cheval::findOrFail($data['cheval_id']),
        );

        return response()->json($participation->load('cheval', 'course'), 201);
    }

    // POST /api/engagements/{participation}/non-partant
    public function nonPartant(Request $request, Participation $participation)
    {
        return $this->service->declarerNonPartant($request->user()->proprietaire, $participation);
    }
}
