<?php

namespace App\Services;

use App\Models\Course;
use App\Models\Participation;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

// Saisie de l'arrivée et calcul des gains (RG9, RG10)
class ResultatService
{
    /**
     * @param  array<int, array{participation_id:int, statut:string, rang:?int, temps_realise:?float}>  $resultats
     */
    public function saisir(Course $course, array $resultats): Course
    {
        if ($course->statut !== Course::CLOTUREE) {
            $this->refuser("Les résultats se saisissent quand la course est clôturée (statut actuel : {$course->statut}).");
        }

        $partants = $course->participations()->where('statut', Participation::PARTANT)->get()->keyBy('id');
        if ($partants->isEmpty()) {
            $this->refuser("Cette course n'a aucun partant.");
        }

        $parId = collect($resultats)->keyBy('participation_id');

        // Chaque partant doit recevoir un résultat, et rien d'autre
        if ($parId->keys()->sort()->values()->all() !== $partants->keys()->sort()->values()->all()) {
            $this->refuser("Il faut un résultat pour chaque partant, et seulement pour eux.");
        }

        // RG9 : les arrivés ont des rangs 1, 2, ..., n sans trou ni doublon
        $rangs = $parId->where('statut', Participation::ARRIVE)->pluck('rang')->map(fn ($r) => (int) $r)->sort()->values();
        if ($rangs->isEmpty() || $rangs->all() !== range(1, $rangs->count())) {
            $this->refuser("Les rangs des chevaux arrivés doivent aller de 1 à {$rangs->count()}, sans trou ni doublon.");
        }

        DB::transaction(function () use ($course, $partants, $parId) {
            foreach ($partants as $id => $participation) {
                $r = $parId[$id];
                $arrive = $r['statut'] === Participation::ARRIVE;

                $participation->statut = $r['statut'];
                $participation->rang = $arrive ? (int) $r['rang'] : null;
                $participation->temps_realise = $arrive ? ($r['temps_realise'] ?? null) : null;
                $participation->gain = $participation->calculerGain($course->allocation); // RG10
                $participation->save();
            }

            $course->update(['statut' => Course::TERMINEE]);
        });

        return $course->fresh();
    }

    private function refuser(string $message): never
    {
        throw ValidationException::withMessages(['regle' => $message]);
    }
}
