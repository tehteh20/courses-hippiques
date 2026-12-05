# Galop : gestion de courses hippiques

Projet S5 (3IIR, EMSI Marrakech) : conception et réalisation d'une application de gestion de courses hippiques.

| Dossier  | Contenu                                                         |
|----------|-----------------------------------------------------------------|
| `docs/`  | Dossier de conception (PDF + source HTML) : cas d'utilisation, classes, états, règles de gestion |
| `back/`  | API REST **Laravel 12** (PHP 8.2), authentification **Sanctum** par session (cookies), base **MySQL** |
| `front/` | Interface **React 19** + Vite + React Router                     |
| `tools/` | `composer.phar` (Composer n'est pas installé globalement), scripts de création de la base MySQL |

## Fonctionnalités par rôle

- **Tous les connectés** : page « Mon compte » (modifier son profil, changer son mot de passe).
- **Visiteur** : page d'accueil, programme des réunions (filtres par hippodrome et discipline), résultats, fiche course (partants / arrivée), liste et fiche des chevaux, classements chevaux et jockeys, inscription propriétaire.
- **Propriétaire** : CRUD de ses chevaux, engagement d'un cheval sur une course programmée, déclaration de non-partant, suivi de ses engagements et de ses gains.
- **Jockey** : ses montes et ses statistiques (courses, victoires, podiums, gains).
- **Administrateur** : tableau de bord (engagements à valider, courses à clôturer, arrivées à saisir), référentiel (hippodromes, entraîneurs, jockeys), réunions et courses, validation des engagements (numéro + jockey + poids), clôture, annulation, saisie de l'arrivée avec calcul automatique des gains, gestion des comptes.

Les règles de gestion RG1 à RG12 du dossier de conception sont appliquées côté API (contraintes d'unicité, validations, `app/Services/EngagementService.php` et `ResultatService.php`).

---

## 1. Base de données MySQL (à faire une seule fois par machine)

Serveur : MySQL 8 (service Windows `MySQL80`, port 3306).

| Paramètre | Valeur |
|-----------|--------|
| Base      | `courses_hippiques` |
| Utilisateur | `hippique` |
| Mot de passe | `Hippique2026!` |

Ces valeurs sont déjà dans `back/.env` et `back/.env.example`.

Pour créer la base et l'utilisateur, deux possibilités :

- **Vous connaissez le mot de passe root** : exécutez `tools/setup-mysql.sql` dans MySQL Workbench.
- **Sans le mot de passe root** : lancez `tools/setup-mysql.ps1` dans un PowerShell **administrateur**. Le script redémarre une fois le service MySQL80 avec `tools/setup-mysql.sql` comme `init-file`, puis remet `my.ini` dans son état d'origine. Le compte root n'est pas modifié.

## 2. Lancer l'API (back)

PHP vient de XAMPP (`C:\xampp\php\php.exe`).

```powershell
cd back
C:\xampp\php\php.exe -d extension=zip ..\tools\composer.phar install   # seulement après un clone
C:\xampp\php\php.exe artisan key:generate                               # seulement après un clone
C:\xampp\php\php.exe artisan migrate:fresh --seed                       # crée les tables + données de démo
C:\xampp\php\php.exe artisan serve --port=8000
```

L'API répond sur http://localhost:8000/api (ex. http://localhost:8000/api/reunions).

`migrate:fresh --seed` **efface tout** et remet les données de démonstration : pratique avant une soutenance.

Tests automatiques (base SQLite en mémoire, ne touche pas MySQL) :

```powershell
C:\xampp\php\php.exe artisan test
```

## 3. Lancer l'interface (front)

```powershell
cd front
npm install      # seulement après un clone
npm run dev
```

Ouvrir **http://localhost:5173** (et pas `127.0.0.1:5173` : le cookie de session est lié au nom `localhost`). L'adresse de l'API est dans `front/.env` (`VITE_API_URL`).

### Comment marche la connexion

L'authentification utilise **Sanctum en mode SPA**, c'est-à-dire une **session PHP** classique et non un jeton stocké dans le navigateur :

1. Avant toute requête qui modifie quelque chose (POST, PUT, DELETE), le front appelle `GET /sanctum/csrf-cookie`. Laravel renvoie un cookie `XSRF-TOKEN`.
2. `front/src/api.js` recopie ce cookie dans l'en-tête `X-XSRF-TOKEN` de chaque requête (protection CSRF). Sans lui, Laravel répond **419**.
3. `POST /api/login` ouvre la session : le navigateur reçoit le cookie de session (`HttpOnly`, donc illisible par JavaScript). Les sessions sont stockées dans la table MySQL `sessions`.
4. Toutes les requêtes partent avec `credentials: "include"` ; au rechargement de la page, `GET /api/me` indique si la session est toujours ouverte.

Côté Laravel : `$middleware->statefulApi()` dans `bootstrap/app.php`, `config/cors.php` (`supports_credentials`), et dans `.env` `FRONTEND_URL` et `SANCTUM_STATEFUL_DOMAINS`.

## Comptes de démonstration

Créés par `database/seeders/DatabaseSeeder.php` :

| Rôle          | Email                  | Mot de passe   |
|---------------|------------------------|----------------|
| Administrateur| admin@hippique.test    | Admin@2026     |
| Propriétaire  | hicham@hippique.test   | Proprio@2026   |
| Propriétaire  | leila@hippique.test    | Proprio@2026   |
| Jockey        | youssef@hippique.test  | Jockey@2026    |

Données de démo : 3 hippodromes, 3 entraîneurs, 6 jockeys, 8 chevaux, 4 réunions (2 passées avec résultats et une course annulée, 2 à venir avec des partants et des engagements en attente).

## Scénario de démonstration

1. **Visiteur** : Accueil → Programme (filtrer par hippodrome) → ouvrir une course → Résultats → Classements.
2. **Propriétaire** (hicham) : Mes chevaux → ajouter un cheval → ouvrir une course programmée → « Engager ».
   Essayer d'engager un cheval déjà partant dans une autre course de la même réunion → refus (RG7).
3. **Admin** : Administration (le tableau de bord liste ce qui est à traiter) → Réunions & courses → « Gérer » la course →
   valider l'engagement (numéro + jockey) → « Clôturer » → saisir l'arrivée → les gains sont répartis 50/20/15/10/5 % (RG10).
4. **Jockey** (youssef) : Mes montes → la nouvelle course apparaît dans ses statistiques.

## Structure du code

```
back/
  app/Models/            Hippodrome, Reunion, Course, Cheval, Participation, Jockey, Proprietaire, Entraineur, User
  app/Services/          EngagementService (RG4-RG8, RG12), ResultatService (RG9, RG10)
  app/Http/Controllers/  publics, Proprietaire/, Jockey/, Admin/
  app/Http/Middleware/EnsureRole.php   middleware "role:ADMIN"
  routes/api.php         toutes les routes de l'API
  database/migrations/   une migration par table
  tests/Feature/         tests des règles de gestion
front/src/
  api.js                 fonction api() : fetch + cookies de session + CSRF + erreurs
  hooks/useApi.js        charger une ressource dans un composant
  auth/                  AuthProvider (connexion, inscription, déconnexion) + useAuth()
  ui/                    UiProvider : fenêtre de confirmation + notifications, useUi()
  components/            Layout, Navbar, Logo, Icone, RequireRole, Formulaire et Crud génériques, Badge, Etat, CourseCard
  pages/                 Accueil, Connexion, Inscription, MonCompte, pages publiques, proprietaire/, jockey/, admin/
  utils/format.js        affichage des dates, montants, temps, libellés
```
