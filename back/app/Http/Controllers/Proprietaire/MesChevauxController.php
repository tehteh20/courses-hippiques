<?php

namespace App\Http\Controllers\Proprietaire;

use App\Http\Controllers\Controller;
use App\Models\Cheval;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

// Le propriétaire gère SES chevaux uniquement (RG12)
class MesChevauxController extends Controller
{
    public function index(Request $request)
    {
        return $request->user()->proprietaire->chevaux()
            ->with('entraineur')
            ->withSum('participations as gains', 'gain')
            ->withCount(['participations as victoires' => fn ($q) => $q->where('rang', 1)])
            ->orderBy('nom')
            ->get();
    }

    public function store(Request $request)
    {
        $data = $this->valider($request);
        $data['proprietaire_id'] = $request->user()->proprietaire->id;

        return response()->json(Cheval::create($data), 201);
    }

    public function update(Request $request, Cheval $cheval)
    {
        $this->verifierProprietaire($request, $cheval);
        $cheval->update($this->valider($request, $cheval));

        return $cheval;
    }

    public function destroy(Request $request, Cheval $cheval)
    {
        $this->verifierProprietaire($request, $cheval);

        if ($cheval->participations()->exists()) {
            return response()->json(['message' => 'Ce cheval a déjà couru ou est engagé : il ne peut pas être supprimé.'], 422);
        }
        $cheval->delete();

        return response()->noContent();
    }

    private function valider(Request $request, ?Cheval $cheval = null): array
    {
        return $request->validate([
            'nom' => ['required', 'string', 'max:100', Rule::unique('chevaux', 'nom')->ignore($cheval?->id)],
            'date_naissance' => 'required|date|before:today',
            'sexe' => 'required|in:MALE,FEMELLE,HONGRE',
            'race' => 'required|in:PUR_SANG_ARABE,PUR_SANG_ANGLAIS,TROTTEUR',
            'robe' => 'nullable|string|max:30',
            'entraineur_id' => 'nullable|exists:entraineurs,id',
        ]);
    }

    private function verifierProprietaire(Request $request, Cheval $cheval): void
    {
        abort_if($cheval->proprietaire_id !== $request->user()->proprietaire->id, 403, 'Ce cheval ne vous appartient pas.');
    }
}
