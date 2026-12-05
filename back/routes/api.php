<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ChevalController;
use App\Http\Controllers\ClassementController;
use App\Http\Controllers\Jockey\MesMontesController;
use App\Http\Controllers\ProgrammeController;
use App\Http\Controllers\Proprietaire\EngagementController;
use App\Http\Controllers\Proprietaire\MesChevauxController;
use Illuminate\Support\Facades\Route;

/*
| Toutes ces routes sont préfixées par /api (ex. GET http://localhost:8000/api/reunions).
*/

// ---------- Public (visiteur) ----------
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/reunions', [ProgrammeController::class, 'reunions']);
Route::get('/courses/{course}', [ProgrammeController::class, 'course']);
Route::get('/chevaux', [ChevalController::class, 'index']);
Route::get('/chevaux/{cheval}', [ChevalController::class, 'show']);
Route::get('/classements/chevaux', [ClassementController::class, 'chevaux']);
Route::get('/classements/jockeys', [ClassementController::class, 'jockeys']);
Route::get('/hippodromes', [Admin\HippodromeController::class, 'index']);
Route::get('/entraineurs', [Admin\EntraineurController::class, 'index']);

// ---------- Connecté (session PHP, vérifiée par le middleware auth:sanctum) ----------
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [AuthController::class, 'modifierProfil']);
    Route::put('/me/mot-de-passe', [AuthController::class, 'changerMotDePasse']);

    // Propriétaire
    Route::middleware('role:PROPRIETAIRE')->group(function () {
        Route::get('/mes-chevaux', [MesChevauxController::class, 'index']);
        Route::post('/mes-chevaux', [MesChevauxController::class, 'store']);
        Route::put('/mes-chevaux/{cheval}', [MesChevauxController::class, 'update']);
        Route::delete('/mes-chevaux/{cheval}', [MesChevauxController::class, 'destroy']);

        Route::get('/mes-engagements', [EngagementController::class, 'index']);
        Route::post('/engagements', [EngagementController::class, 'store']);
        Route::post('/engagements/{participation}/non-partant', [EngagementController::class, 'nonPartant']);
    });

    // Jockey
    Route::get('/mes-montes', [MesMontesController::class, 'index'])->middleware('role:JOCKEY');

    // Administrateur
    Route::middleware('role:ADMIN')->prefix('admin')->group(function () {
        Route::get('/tableau-de-bord', Admin\TableauDeBordController::class);

        Route::apiResource('hippodromes', Admin\HippodromeController::class)->except('show');
        Route::apiResource('entraineurs', Admin\EntraineurController::class)->except('show');
        Route::apiResource('jockeys', Admin\JockeyController::class)->except('show');
        Route::apiResource('reunions', Admin\ReunionController::class)->except('show');
        Route::apiResource('courses', Admin\CourseController::class)->only(['store', 'update', 'destroy']);

        Route::post('/courses/{course}/cloturer', [Admin\CourseController::class, 'cloturer']);
        Route::post('/courses/{course}/annuler', [Admin\CourseController::class, 'annuler']);
        Route::get('/courses/{course}/participations', [Admin\ParticipationController::class, 'index']);
        Route::post('/participations/{participation}/valider', [Admin\ParticipationController::class, 'valider']);
        Route::post('/participations/{participation}/refuser', [Admin\ParticipationController::class, 'refuser']);
        Route::post('/courses/{course}/resultats', [Admin\ResultatController::class, 'store']);

        Route::get('/users', [Admin\UserController::class, 'index']);
        Route::post('/users', [Admin\UserController::class, 'store']);
        Route::delete('/users/{user}', [Admin\UserController::class, 'destroy']);
    });
});
