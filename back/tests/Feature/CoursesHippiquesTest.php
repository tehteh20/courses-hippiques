<?php

namespace Tests\Feature;

use App\Models\Cheval;
use App\Models\Course;
use App\Models\Jockey;
use App\Models\Participation;
use App\Models\Reunion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Teste le parcours complet et les règles de gestion sur les données du seeder
class CoursesHippiquesTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    // Les requêtes de test se présentent comme venant du front React : Laravel leur ouvre une session
    private function depuisLeFront(): static
    {
        return $this->withHeader('Origin', 'http://localhost:5173');
    }

    // Connexion réelle par l'API (vérifie le mot de passe) ; renvoie l'utilisateur
    private function connecte(string $email, string $password): User
    {
        $this->depuisLeFront()->postJson('/api/login', compact('email', 'password'))->assertOk();

        return User::where('email', $email)->firstOrFail();
    }

    // Change d'utilisateur entre deux requêtes du même test.
    // On vide la session : sinon Sanctum (AuthenticateSession) y trouve l'empreinte du mot de passe
    // de l'utilisateur précédent et refuse la requête, comme pour un vol de session.
    private function comme(User $user): static
    {
        $this->flushSession();
        $this->app['auth']->forgetGuards();

        return $this->actingAs($user);
    }

    private function nouvelleCourse(array $attrs = []): Course
    {
        $reunion = Reunion::create(['date' => now()->addDays(30)->toDateString(), 'numero' => 3, 'hippodrome_id' => 2]);

        return Course::create(array_merge([
            'reunion_id' => $reunion->id, 'numero' => 1, 'nom' => 'Prix Test', 'heure_depart' => '14:00',
            'discipline' => 'PLAT', 'distance' => 1800, 'allocation' => 100000, 'age_min' => 3, 'age_max' => 9,
            'nb_max_partants' => 2,
        ], $attrs));
    }

    public function test_pages_publiques(): void
    {
        $this->getJson('/api/reunions')->assertOk()->assertJsonCount(2);
        $passees = $this->getJson('/api/reunions?periode=passees')->assertOk()->assertJsonCount(2);
        // Après l'arrivée, les chevaux classés comptent toujours comme partants
        $casablanca = collect($passees->json('*.courses.*'))->firstWhere('nom', 'Prix de Casablanca');
        $this->assertSame(6, $casablanca['nb_partants']);
        $this->getJson('/api/chevaux')->assertOk()->assertJsonCount(8);
        $this->getJson('/api/classements/jockeys')->assertOk();

        // Course 1 terminée : premier = Nour El Atlas, 50 % de 80 000
        $course = $this->getJson('/api/courses/1')->assertOk();
        $this->assertSame('Nour El Atlas', $course->json('participations.0.cheval.nom'));
        $this->assertEquals(40000, $course->json('participations.0.gain'));
    }

    public function test_les_roles_sont_respectes(): void
    {
        $this->getJson('/api/mes-chevaux')->assertStatus(401);

        $proprio = $this->connecte('hicham@hippique.test', 'Proprio@2026');
        $this->comme($proprio)->getJson('/api/admin/users')->assertStatus(403);
        $this->comme($proprio)->getJson('/api/mes-chevaux')->assertOk()->assertJsonCount(4);
    }

    public function test_inscription_cree_un_proprietaire(): void
    {
        $this->depuisLeFront()->postJson('/api/register', [
            'nom' => 'Amrani', 'prenom' => 'Sara', 'email' => 'sara@hippique.test',
            'password' => 'MotDePasse1', 'password_confirmation' => 'MotDePasse1',
        ])->assertCreated()->assertJsonPath('role', 'PROPRIETAIRE')->assertJsonPath('proprietaire.nom', 'Amrani');

        // L'inscription connecte directement l'utilisateur (session ouverte)
        $this->assertAuthenticated('web');
    }

    public function test_parcours_complet_engagement_validation_resultats(): void
    {
        $course = $this->nouvelleCourse();
        $hicham = $this->connecte('hicham@hippique.test', 'Proprio@2026');
        $leila = $this->connecte('leila@hippique.test', 'Proprio@2026');
        $admin = $this->connecte('admin@hippique.test', 'Admin@2026');

        // Engagements
        $e1 = $this->comme($hicham)->postJson('/api/engagements', ['course_id' => $course->id, 'cheval_id' => 1])->assertCreated()->json('id');
        $e2 = $this->comme($leila)->postJson('/api/engagements', ['course_id' => $course->id, 'cheval_id' => 5])->assertCreated()->json('id');
        $e3 = $this->comme($leila)->postJson('/api/engagements', ['course_id' => $course->id, 'cheval_id' => 6])->assertCreated()->json('id');

        // RG12 : Hicham ne peut pas engager le cheval de Leila
        $this->comme($hicham)->postJson('/api/engagements', ['course_id' => $course->id, 'cheval_id' => 7])->assertStatus(422);

        // Validation par l'admin
        $this->comme($admin)->postJson("/api/admin/participations/$e1/valider", ['numero' => 1, 'jockey_id' => 1])->assertOk()->assertJsonPath('statut', 'PARTANT');
        // RG8 : numéro déjà pris
        $this->comme($admin)->postJson("/api/admin/participations/$e2/valider", ['numero' => 1, 'jockey_id' => 2])->assertStatus(422);
        // RG8 : jockey déjà pris
        $this->comme($admin)->postJson("/api/admin/participations/$e2/valider", ['numero' => 2, 'jockey_id' => 1])->assertStatus(422);
        $this->comme($admin)->postJson("/api/admin/participations/$e2/valider", ['numero' => 2, 'jockey_id' => 2])->assertOk();
        // RG6 : course complète (2 partants max)
        $this->comme($admin)->postJson("/api/admin/participations/$e3/valider", ['numero' => 3, 'jockey_id' => 3])
            ->assertStatus(422)->assertJsonPath('errors.regle.0', fn ($m) => str_contains($m, 'complète'));

        // Résultats impossibles avant la clôture
        $this->comme($admin)->postJson("/api/admin/courses/{$course->id}/resultats", ['resultats' => []])->assertStatus(422);

        // Clôture : l'engagement non validé passe en REFUSE
        $this->comme($admin)->postJson("/api/admin/courses/{$course->id}/cloturer")->assertOk()->assertJsonPath('statut', 'CLOTUREE');
        $this->assertSame('REFUSE', Participation::find($e3)->statut);

        // RG9 : rangs avec un trou -> refusé
        $this->comme($admin)->postJson("/api/admin/courses/{$course->id}/resultats", ['resultats' => [
            ['participation_id' => $e1, 'statut' => 'ARRIVE', 'rang' => 1],
            ['participation_id' => $e2, 'statut' => 'ARRIVE', 'rang' => 3],
        ]])->assertStatus(422);

        // Saisie correcte -> gains RG10
        $this->comme($admin)->postJson("/api/admin/courses/{$course->id}/resultats", ['resultats' => [
            ['participation_id' => $e1, 'statut' => 'ARRIVE', 'rang' => 2, 'temps_realise' => 110.5],
            ['participation_id' => $e2, 'statut' => 'ARRIVE', 'rang' => 1, 'temps_realise' => 110.1],
        ]])->assertOk()->assertJsonPath('statut', 'TERMINEE');

        $this->assertEquals(50000, Participation::find($e2)->gain);
        $this->assertEquals(20000, Participation::find($e1)->gain);
    }

    public function test_regles_age_et_une_course_par_reunion(): void
    {
        $hicham = $this->connecte('hicham@hippique.test', 'Proprio@2026');

        // RG5 : course réservée aux 3-4 ans, Nour El Atlas (née en 2020) est trop âgée
        $course = $this->nouvelleCourse(['age_min' => 3, 'age_max' => 4]);
        $this->comme($hicham)->postJson('/api/engagements', ['course_id' => $course->id, 'cheval_id' => 2])
            ->assertStatus(422)->assertJsonPath('errors.regle.0', fn ($m) => str_contains($m, 'ans'));

        // RG7 : Zaher (cheval 1) est déjà dans la course 3.2 ; il ne peut pas courir la 3.1 de la même réunion
        $this->comme($hicham)->postJson('/api/engagements', ['course_id' => 4, 'cheval_id' => 1])
            ->assertStatus(422)->assertJsonPath('errors.regle.0', fn ($m) => str_contains($m, 'réunion'));
    }

    public function test_non_partant_libere_le_numero(): void
    {
        $hicham = $this->connecte('hicham@hippique.test', 'Proprio@2026');
        // Sahara Star (cheval 3) est partant n°1 de la course 4
        $p = Participation::where('course_id', 4)->where('cheval_id', 3)->first();

        $this->comme($hicham)->postJson("/api/engagements/{$p->id}/non-partant")->assertOk()
            ->assertJsonPath('statut', 'NON_PARTANT')->assertJsonPath('numero', null);
    }

    public function test_jockey_voit_ses_montes(): void
    {
        $jockey = $this->connecte('youssef@hippique.test', 'Jockey@2026');
        $this->comme($jockey)->getJson('/api/mes-montes')->assertOk()
            ->assertJsonPath('statistiques.montes', 2)
            ->assertJsonPath('jockey.nom', 'Benali');
    }

    public function test_admin_gere_le_referentiel(): void
    {
        $admin = $this->connecte('admin@hippique.test', 'Admin@2026');

        $this->comme($admin)->postJson('/api/admin/hippodromes', ['nom' => 'Hippodrome de Rabat', 'ville' => 'Rabat', 'type_piste' => 'GAZON'])->assertCreated();
        // RG1 : deux réunions le même jour au même hippodrome
        $date = Reunion::find(3)->date->toDateString();
        $this->comme($admin)->postJson('/api/admin/reunions', ['hippodrome_id' => 2, 'date' => $date, 'numero' => 5])->assertStatus(422);
        // RG2 : numéro de course déjà pris dans la réunion
        $this->comme($admin)->postJson('/api/admin/courses', [
            'reunion_id' => 3, 'numero' => 1, 'nom' => 'Doublon', 'heure_depart' => '17:00', 'discipline' => 'PLAT',
            'distance' => 1600, 'allocation' => 50000, 'age_min' => 3, 'age_max' => 6, 'nb_max_partants' => 8,
        ])->assertStatus(422);

        // Compte jockey relié à une fiche
        $this->comme($admin)->postJson('/api/admin/users', [
            'name' => 'Omar Ait Lahcen', 'email' => 'omar@hippique.test', 'password' => 'Jockey@2026', 'role' => 'JOCKEY', 'jockey_id' => 2,
        ])->assertCreated();
        $this->assertNotNull(Jockey::find(2)->user_id);
    }

    public function test_session_connexion_et_deconnexion(): void
    {
        // Mauvais mot de passe -> 422 avec un message sur le champ email
        $this->depuisLeFront()->postJson('/api/login', ['email' => 'admin@hippique.test', 'password' => 'faux'])
            ->assertStatus(422)->assertJsonValidationErrors('email');
        $this->assertGuest('web');

        $admin = $this->connecte('admin@hippique.test', 'Admin@2026');
        $this->assertAuthenticatedAs($admin, 'web');

        $this->depuisLeFront()->postJson('/api/logout')->assertOk();
        $this->assertGuest('web');
    }

    public function test_mon_compte_profil_et_mot_de_passe(): void
    {
        $hicham = $this->connecte('hicham@hippique.test', 'Proprio@2026');

        $this->comme($hicham)->putJson('/api/me', [
            'name' => 'Hicham E.', 'email' => 'hicham@hippique.test', 'telephone' => '0600000000', 'adresse' => 'Rabat',
        ])->assertOk()->assertJsonPath('name', 'Hicham E.')->assertJsonPath('proprietaire.adresse', 'Rabat');

        // Email déjà pris par un autre compte
        $this->comme($hicham)->putJson('/api/me', ['name' => 'Hicham', 'email' => 'leila@hippique.test'])
            ->assertStatus(422)->assertJsonValidationErrors('email');

        // Ancien mot de passe faux -> refusé ; correct -> accepté
        $this->comme($hicham)->putJson('/api/me/mot-de-passe', [
            'mot_de_passe_actuel' => 'mauvais', 'password' => 'Nouveau@2026', 'password_confirmation' => 'Nouveau@2026',
        ])->assertStatus(422)->assertJsonValidationErrors('mot_de_passe_actuel');

        $this->comme($hicham)->putJson('/api/me/mot-de-passe', [
            'mot_de_passe_actuel' => 'Proprio@2026', 'password' => 'Nouveau@2026', 'password_confirmation' => 'Nouveau@2026',
        ])->assertOk();

        $this->app['auth']->forgetGuards();
        $this->connecte('hicham@hippique.test', 'Nouveau@2026');
    }

    public function test_tableau_de_bord_admin(): void
    {
        $admin = $this->connecte('admin@hippique.test', 'Admin@2026');
        $proprio = User::where('email', 'leila@hippique.test')->first();

        $this->comme($proprio)->getJson('/api/admin/tableau-de-bord')->assertStatus(403);

        // Le seeder laisse 3 engagements en attente : 2 sur la course 4, 1 sur la course 5
        $this->comme($admin)->getJson('/api/admin/tableau-de-bord')->assertOk()
            ->assertJsonPath('chiffres.engagements_en_attente', 3)
            ->assertJsonPath('chiffres.chevaux', 8)
            ->assertJsonCount(2, 'a_valider');
    }
}
