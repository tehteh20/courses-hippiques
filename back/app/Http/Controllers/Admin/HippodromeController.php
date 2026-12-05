<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Hippodrome;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class HippodromeController extends Controller
{
    public function index()
    {
        return Hippodrome::orderBy('nom')->get();
    }

    public function store(Request $request)
    {
        return response()->json(Hippodrome::create($this->valider($request)), 201);
    }

    public function update(Request $request, Hippodrome $hippodrome)
    {
        $hippodrome->update($this->valider($request, $hippodrome));

        return $hippodrome;
    }

    public function destroy(Hippodrome $hippodrome)
    {
        if ($hippodrome->reunions()->exists()) {
            return response()->json(['message' => 'Cet hippodrome a des réunions : supprimez-les d\'abord.'], 422);
        }
        $hippodrome->delete();

        return response()->noContent();
    }

    private function valider(Request $request, ?Hippodrome $h = null): array
    {
        return $request->validate([
            'nom' => ['required', 'string', 'max:100', Rule::unique('hippodromes', 'nom')->ignore($h?->id)],
            'ville' => 'required|string|max:100',
            'type_piste' => 'required|in:GAZON,SABLE',
        ]);
    }
}
