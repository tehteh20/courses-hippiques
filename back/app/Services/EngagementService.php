<?php

namespace App\Services;

use App\Models\Cheval;
use App\Models\Course;
use App\Models\Participation;
use App\Models\Proprietaire;
use Illuminate\Validation\ValidationException;

// Toutes les règles de gestion autour des engagements (RG4 à RG8)
class EngagementService
{
    // Le propriétaire inscrit son cheval à une course
    public function engager(Proprietaire $proprietaire, Course $course, Cheval $cheval): Participation
    {
        // RG12 : un propriétaire n'engage que ses propres chevaux
        if ($cheval->proprietaire_id !== $proprietaire->id) {
            $this->refuser("Ce cheval ne vous appartient pas.");
        }

        if ($course->participations()->where('cheval_id', $cheval->id)->exists()) {
            $this->refuser("Ce cheval est déjà engagé dans cette course.");
        }

        $this->verifierConditions($course, $cheval);

        return Participation::create([
            'course_id' => $course->id,
            'cheval_id' => $cheval->id,
            'statut' => Participation::ENGAGE,
        ]);
    }

    // Le propriétaire retire son cheval avant le départ
    public function declarerNonPartant(Proprietaire $proprietaire, Participation $participation): Participation
    {
        if ($participation->cheval->proprietaire_id !== $proprietaire->id) {
            $this->refuser("Cet engagement ne vous appartient pas.");
        }
        if (! in_array($participation->statut, [Participation::ENGAGE, Participation::PARTANT], true)) {
            $this->refuser("Seul un cheval engagé ou partant peut être déclaré non-partant.");
        }
        if (! in_array($participation->course->statut, [Course::PROGRAMMEE, Course::CLOTUREE], true)) {
            $this->refuser("La course n'est plus modifiable.");
        }

        // On libère le numéro et le jockey pour un autre cheval (RG8)
        $participation->update([
            'statut' => Participation::NON_PARTANT,
            'numero' => null,
            'jockey_id' => null,
        ]);

        return $participation;
    }

    // L'administrateur accepte l'engagement : numéro + jockey
    public function valider(Participation $participation, int $numero, int $jockeyId, ?float $poidsPorte): Participation
    {
        $course = $participation->course;

        if ($participation->statut !== Participation::ENGAGE) {
            $this->refuser("Seul un engagement en attente peut être validé.");
        }
        if (! in_array($course->statut, [Course::PROGRAMMEE, Course::CLOTUREE], true)) {
            $this->refuser("La course n'accepte plus de partants.");
        }

        $this->verifierConditions($course, $participation->cheval, $participation->id, false);

        // RG6
        if ($course->placesRestantes() <= 0) {
            $this->refuser("La course est complète ({$course->nb_max_partants} partants maximum).");
        }

        // RG8 : numéro et jockey uniques dans la course
        $autres = $course->participations()->where('id', '!=', $participation->id);
        if ((clone $autres)->where('numero', $numero)->exists()) {
            $this->refuser("Le numéro $numero est déjà attribué dans cette course.");
        }
        if ((clone $autres)->where('jockey_id', $jockeyId)->exists()) {
            $this->refuser("Ce jockey monte déjà un autre cheval dans cette course.");
        }

        $participation->update([
            'statut' => Participation::PARTANT,
            'numero' => $numero,
            'jockey_id' => $jockeyId,
            'poids_porte' => $poidsPorte,
        ]);

        return $participation;
    }

    public function refuserEngagement(Participation $participation): Participation
    {
        if ($participation->statut !== Participation::ENGAGE) {
            $this->refuser("Seul un engagement en attente peut être refusé.");
        }
        $participation->update(['statut' => Participation::REFUSE]);

        return $participation;
    }

    // RG4, RG5, RG7
    private function verifierConditions(Course $course, Cheval $cheval, ?int $ignorerId = null, bool $verifierDate = true): void
    {
        $reunion = $course->reunion;

        // RG4 : course programmée, et au plus tard la veille
        if ($verifierDate) {
            if ($course->statut !== Course::PROGRAMMEE) {
                $this->refuser("Les engagements sont fermés pour cette course.");
            }
            if (now()->startOfDay()->gte($reunion->date)) {
                $this->refuser("La date limite d'engagement (la veille de la course) est dépassée.");
            }
        }

        // RG5 : âge du cheval
        $age = $cheval->age($reunion->date);
        if ($age < $course->age_min || $age > $course->age_max) {
            $this->refuser("{$cheval->nom} a $age ans ; la course accepte de {$course->age_min} à {$course->age_max} ans.");
        }

        // RG7 : une seule course par réunion
        $dejaPris = Participation::where('cheval_id', $cheval->id)
            ->whereIn('course_id', $reunion->courses()->where('id', '!=', $course->id)->pluck('id'))
            ->whereNotIn('statut', [Participation::REFUSE, Participation::NON_PARTANT])
            ->when($ignorerId, fn ($q) => $q->where('id', '!=', $ignorerId))
            ->exists();
        if ($dejaPris) {
            $this->refuser("{$cheval->nom} court déjà une autre course de cette réunion.");
        }
    }

    private function refuser(string $message): never
    {
        throw ValidationException::withMessages(['regle' => $message]);
    }
}
