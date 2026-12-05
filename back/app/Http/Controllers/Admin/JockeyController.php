<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Jockey;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class JockeyController extends Controller
{
    public function index()
    {
        return Jockey::with('user:id,email')->orderBy('nom')->get();
    }

    public function store(Request $request)
    {
        return response()->json(Jockey::create($this->valider($request)), 201);
    }

    public function update(Request $request, Jockey $jockey)
    {
        $jockey->update($this->valider($request, $jockey));

        return $jockey;
    }

    public function destroy(Jockey $jockey)
    {
        if ($jockey->participations()->exists()) {
            return response()->json(['message' => 'Ce jockey a déjà des montes : il ne peut pas être supprimé.'], 422);
        }
        $jockey->delete();

        return response()->noContent();
    }

    private function valider(Request $request, ?Jockey $j = null): array
    {
        return $request->validate([
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'numero_licence' => ['required', 'string', 'max:30', Rule::unique('jockeys', 'numero_licence')->ignore($j?->id)],
            'poids' => 'required|numeric|between:40,80',
            'date_naissance' => 'required|date|before:today',
        ]);
    }
}
