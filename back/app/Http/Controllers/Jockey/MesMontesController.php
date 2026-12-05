<?php

namespace App\Http\Controllers\Jockey;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class MesMontesController extends Controller
{
    // Les courses où le jockey connecté monte, avec ses statistiques
    public function index(Request $request)
    {
        $jockey = $request->user()->jockey;

        if (! $jockey) {
            return response()->json(['message' => "Aucune fiche jockey n'est liée à ce compte."], 404);
        }

        $montes = $jockey->participations()
            ->with(['cheval', 'course.reunion.hippodrome'])
            ->latest('id')
            ->get();

        return [
            'jockey' => $jockey,
            'statistiques' => [
                'montes' => $montes->whereIn('statut', ['ARRIVE', 'NON_CLASSE', 'DISQUALIFIE'])->count(),
                'victoires' => $montes->where('rang', 1)->count(),
                'podiums' => $montes->whereBetween('rang', [1, 3])->count(),
                'gains' => (float) $montes->sum('gain'),
            ],
            'montes' => $montes->values(),
        ];
    }
}
