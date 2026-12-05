<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Reunion;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ReunionController extends Controller
{
    public function index()
    {
        return Reunion::with(['hippodrome', 'courses'])->orderByDesc('date')->get();
    }

    public function store(Request $request)
    {
        return response()->json(Reunion::create($this->valider($request))->load('hippodrome'), 201);
    }

    public function update(Request $request, Reunion $reunion)
    {
        $reunion->update($this->valider($request, $reunion));

        return $reunion->load('hippodrome');
    }

    public function destroy(Reunion $reunion)
    {
        $reunion->delete(); // composition : ses courses sont supprimées avec elle

        return response()->noContent();
    }

    private function valider(Request $request, ?Reunion $r = null): array
    {
        return $request->validate([
            'hippodrome_id' => 'required|exists:hippodromes,id',
            // RG1 : une seule réunion par hippodrome et par date
            'date' => [
                'required', 'date',
                Rule::unique('reunions', 'date')
                    ->where('hippodrome_id', $request->input('hippodrome_id'))
                    ->ignore($r?->id),
            ],
            'numero' => 'required|integer|min:1|max:99',
        ], ['date.unique' => 'Cet hippodrome a déjà une réunion à cette date (RG1).']);
    }
}
