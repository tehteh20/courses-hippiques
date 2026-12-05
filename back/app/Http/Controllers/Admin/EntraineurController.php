<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Entraineur;
use Illuminate\Http\Request;

class EntraineurController extends Controller
{
    public function index()
    {
        return Entraineur::withCount('chevaux')->orderBy('nom')->get();
    }

    public function store(Request $request)
    {
        return response()->json(Entraineur::create($this->valider($request)), 201);
    }

    public function update(Request $request, Entraineur $entraineur)
    {
        $entraineur->update($this->valider($request));

        return $entraineur;
    }

    public function destroy(Entraineur $entraineur)
    {
        $entraineur->delete(); // ses chevaux gardent leur fiche, entraineur_id passe à NULL

        return response()->noContent();
    }

    private function valider(Request $request): array
    {
        return $request->validate([
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'telephone' => 'nullable|string|max:20',
        ]);
    }
}
