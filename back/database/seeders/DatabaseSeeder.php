<?php

namespace Database\Seeders;

use App\Models\Cheval;
use App\Models\Course;
use App\Models\Entraineur;
use App\Models\Hippodrome;
use App\Models\Jockey;
use App\Models\Participation;
use App\Models\Proprietaire;
use App\Models\Reunion;
use App\Models\User;
use App\Services\ResultatService;
use Illuminate\Database\Seeder;

// Données de démonstration. Les dates sont calculées à partir d'aujourd'hui,
// pour qu'il y ait toujours des réunions passées (avec résultats) et à venir.
// Comptes de test : voir README.md à la racine du projet.
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ---------- Comptes ----------
        User::create(['name' => 'Administrateur', 'email' => 'admin@hippique.test', 'password' => 'Admin@2026', 'role' => User::ADMIN]);

        $uHicham = User::create(['name' => 'Hicham El Mansouri', 'email' => 'hicham@hippique.test', 'password' => 'Proprio@2026', 'role' => User::PROPRIETAIRE]);
        $uLeila = User::create(['name' => 'Leila Bennani', 'email' => 'leila@hippique.test', 'password' => 'Proprio@2026', 'role' => User::PROPRIETAIRE]);
        $uYoussef = User::create(['name' => 'Youssef Benali', 'email' => 'youssef@hippique.test', 'password' => 'Jockey@2026', 'role' => User::JOCKEY]);

        // ---------- Référentiel ----------
        $anfa = Hippodrome::create(['nom' => 'Hippodrome Anfa', 'ville' => 'Casablanca', 'type_piste' => 'GAZON']);
        $marrakech = Hippodrome::create(['nom' => 'Hippodrome de Marrakech', 'ville' => 'Marrakech', 'type_piste' => 'SABLE']);
        $jadida = Hippodrome::create(['nom' => "Hippodrome d'El Jadida", 'ville' => 'El Jadida', 'type_piste' => 'GAZON']);

        $e1 = Entraineur::create(['nom' => 'Tazi', 'prenom' => 'Rachid', 'telephone' => '0612345678']);
        $e2 = Entraineur::create(['nom' => 'Alaoui', 'prenom' => 'Nadia', 'telephone' => '0623456789']);
        $e3 = Entraineur::create(['nom' => 'Chraibi', 'prenom' => 'Mehdi', 'telephone' => null]);

        $hicham = Proprietaire::create(['nom' => 'El Mansouri', 'prenom' => 'Hicham', 'telephone' => '0661234567', 'adresse' => '12 Rue Ibn Sina, Casablanca', 'user_id' => $uHicham->id]);
        $leila = Proprietaire::create(['nom' => 'Bennani', 'prenom' => 'Leila', 'telephone' => '0677889900', 'adresse' => "Villa 8, Route de l'Ourika, Marrakech", 'user_id' => $uLeila->id]);

        $j = [];
        foreach ([
            ['Benali', 'Youssef', 'JK-1021', 54.5, '1996-04-12', $uYoussef->id],
            ['Ait Lahcen', 'Omar', 'JK-1187', 55.0, '1994-09-03', null],
            ['Fassi', 'Karim', 'JK-0954', 53.5, '1999-01-27', null],
            ['Idrissi', 'Salma', 'JK-1302', 52.0, '2001-06-18', null],
            ['Ouazzani', 'Amine', 'JK-1415', 56.0, '1998-11-09', null],
            ['Kettani', 'Driss', 'JK-0877', 54.0, '1992-02-14', null],
        ] as [$nom, $prenom, $licence, $poids, $naissance, $userId]) {
            $j[] = Jockey::create(['nom' => $nom, 'prenom' => $prenom, 'numero_licence' => $licence, 'poids' => $poids, 'date_naissance' => $naissance, 'user_id' => $userId]);
        }

        $c = [];
        foreach ([
            ['Zaher', '2021-03-14', 'MALE', 'PUR_SANG_ARABE', 'Bai', $hicham, $e1],
            ['Nour El Atlas', '2020-05-02', 'FEMELLE', 'PUR_SANG_ARABE', 'Alezan', $hicham, $e1],
            ['Sahara Star', '2021-01-20', 'HONGRE', 'PUR_SANG_ANGLAIS', 'Gris', $hicham, $e2],
            ['Oued Draa', '2022-04-05', 'MALE', 'PUR_SANG_ANGLAIS', 'Bai brun', $hicham, $e3],
            ['Ouarzazate', '2022-02-11', 'MALE', 'PUR_SANG_ANGLAIS', 'Noir', $leila, $e2],
            ['Lalla Kenza', '2020-04-08', 'FEMELLE', 'PUR_SANG_ARABE', 'Bai brun', $leila, $e2],
            ['Tonnerre', '2019-06-30', 'HONGRE', 'PUR_SANG_ANGLAIS', 'Alezan', $leila, $e3],
            ['Majorelle', '2021-05-21', 'FEMELLE', 'PUR_SANG_ARABE', 'Gris', $leila, $e1],
        ] as [$nom, $naissance, $sexe, $race, $robe, $proprio, $entraineur]) {
            $c[] = Cheval::create(['nom' => $nom, 'date_naissance' => $naissance, 'sexe' => $sexe, 'race' => $race, 'robe' => $robe, 'proprietaire_id' => $proprio->id, 'entraineur_id' => $entraineur->id]);
        }

        // ---------- Réunions et courses ----------
        $r1 = Reunion::create(['date' => now()->subDays(14)->toDateString(), 'numero' => 1, 'hippodrome_id' => $anfa->id]);
        $r2 = Reunion::create(['date' => now()->subDays(7)->toDateString(), 'numero' => 1, 'hippodrome_id' => $jadida->id]);
        $r3 = Reunion::create(['date' => now()->addDays(10)->toDateString(), 'numero' => 1, 'hippodrome_id' => $marrakech->id]);
        $r4 = Reunion::create(['date' => now()->addDays(17)->toDateString(), 'numero' => 2, 'hippodrome_id' => $anfa->id]);

        $course = fn (Reunion $r, int $n, string $nom, string $h, string $disc, int $dist, int $alloc, int $max, string $statut = Course::PROGRAMMEE) => Course::create([
            'reunion_id' => $r->id, 'numero' => $n, 'nom' => $nom, 'heure_depart' => $h, 'discipline' => $disc,
            'distance' => $dist, 'allocation' => $alloc, 'age_min' => 3, 'age_max' => 9, 'nb_max_partants' => $max, 'statut' => $statut,
        ]);

        // Réunion passée 1 : deux courses terminées
        $c11 = $course($r1, 1, 'Prix de Casablanca', '14:30', 'PLAT', 2000, 80000, 12, Course::CLOTUREE);
        $c12 = $course($r1, 2, "Prix de l'Atlas", '15:15', 'OBSTACLE', 3200, 100000, 14, Course::ANNULEE);
        // Réunion passée 2
        $c21 = $course($r2, 1, 'Prix de la Mazagan', '15:00', 'PLAT', 1600, 60000, 10, Course::CLOTUREE);
        // Réunion à venir 1 : engagements en cours
        $c31 = $course($r3, 1, 'Prix de la Ménara', '15:00', 'PLAT', 1600, 70000, 8);
        $c32 = $course($r3, 2, 'Prix des Jardins', '15:45', 'PLAT', 2400, 90000, 10);
        // Réunion à venir 2 : course ouverte, sans engagement
        $course($r4, 1, "Grand Prix d'Anfa", '16:00', 'PLAT', 2400, 150000, 14);

        $partant = fn (Course $co, Cheval $ch, ?Jockey $jo, ?int $num, ?float $poids, string $statut = Participation::PARTANT) => Participation::create([
            'course_id' => $co->id, 'cheval_id' => $ch->id, 'jockey_id' => $jo?->id, 'numero' => $num, 'poids_porte' => $poids, 'statut' => $statut,
        ]);

        // Course 1.1 : 6 partants
        $p = [
            $partant($c11, $c[0], $j[0], 1, 56.0), $partant($c11, $c[1], $j[1], 2, 55.0), $partant($c11, $c[2], $j[2], 3, 57.0),
            $partant($c11, $c[4], $j[3], 4, 54.0), $partant($c11, $c[5], $j[4], 5, 55.5), $partant($c11, $c[6], $j[5], 6, 58.0),
        ];
        $resultats = app(ResultatService::class);
        $resultats->saisir($c11, [
            ['participation_id' => $p[1]->id, 'statut' => 'ARRIVE', 'rang' => 1, 'temps_realise' => 124.35],
            ['participation_id' => $p[0]->id, 'statut' => 'ARRIVE', 'rang' => 2, 'temps_realise' => 124.80],
            ['participation_id' => $p[4]->id, 'statut' => 'ARRIVE', 'rang' => 3, 'temps_realise' => 125.10],
            ['participation_id' => $p[2]->id, 'statut' => 'ARRIVE', 'rang' => 4, 'temps_realise' => 125.62],
            ['participation_id' => $p[5]->id, 'statut' => 'ARRIVE', 'rang' => 5, 'temps_realise' => 126.01],
            ['participation_id' => $p[3]->id, 'statut' => 'NON_CLASSE', 'rang' => null, 'temps_realise' => null],
        ]);

        // Course 2.1 : 5 partants
        $q = [
            $partant($c21, $c[3], $j[0], 1, 55.0), $partant($c21, $c[4], $j[1], 2, 56.0), $partant($c21, $c[7], $j[3], 3, 53.0),
            $partant($c21, $c[5], $j[2], 4, 54.5), $partant($c21, $c[0], $j[4], 5, 56.5),
        ];
        $resultats->saisir($c21, [
            ['participation_id' => $q[2]->id, 'statut' => 'ARRIVE', 'rang' => 1, 'temps_realise' => 98.40],
            ['participation_id' => $q[0]->id, 'statut' => 'ARRIVE', 'rang' => 2, 'temps_realise' => 98.75],
            ['participation_id' => $q[3]->id, 'statut' => 'ARRIVE', 'rang' => 3, 'temps_realise' => 99.02],
            ['participation_id' => $q[4]->id, 'statut' => 'ARRIVE', 'rang' => 4, 'temps_realise' => 99.30],
            ['participation_id' => $q[1]->id, 'statut' => 'DISQUALIFIE', 'rang' => null, 'temps_realise' => null],
        ]);

        // Courses à venir : partants validés + engagements en attente
        $partant($c31, $c[2], $j[0], 1, 56.5);
        $partant($c31, $c[5], $j[1], 2, 55.5);
        $partant($c31, $c[4], null, null, null, Participation::ENGAGE);
        $partant($c31, $c[6], null, null, null, Participation::ENGAGE);
        $partant($c32, $c[0], $j[2], 1, 57.0);
        $partant($c32, $c[7], null, null, null, Participation::ENGAGE);
    }
}
