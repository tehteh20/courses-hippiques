<?php

namespace App\Http\Controllers;

use App\Models\Proprietaire;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

// Authentification par SESSION PHP :
// après connexion, Laravel enregistre l'utilisateur dans la session (table "sessions" de MySQL)
// et le navigateur renvoie automatiquement le cookie de session à chaque requête.
class AuthController extends Controller
{
    // Inscription publique : crée un compte PROPRIETAIRE + sa fiche propriétaire, puis connecte l'utilisateur
    public function register(Request $request)
    {
        $data = $request->validate([
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'email' => 'required|email|max:150|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:255',
        ]);

        $user = DB::transaction(function () use ($data) {
            $user = User::create([
                'name' => $data['prenom'].' '.$data['nom'],
                'email' => $data['email'],
                'password' => $data['password'], // haché automatiquement (cast 'hashed')
                'role' => User::PROPRIETAIRE,
            ]);
            Proprietaire::create([
                'nom' => $data['nom'],
                'prenom' => $data['prenom'],
                'telephone' => $data['telephone'] ?? null,
                'adresse' => $data['adresse'] ?? null,
                'user_id' => $user->id,
            ]);

            return $user;
        });

        Auth::guard('web')->login($user);
        $request->session()->regenerate(); // nouvel identifiant de session (évite la fixation de session)

        return response()->json($this->profil($user), 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        // Auth::attempt vérifie le mot de passe haché et, si c'est bon, enregistre l'utilisateur en session
        if (! Auth::guard('web')->attempt($data)) {
            throw ValidationException::withMessages(['email' => 'Email ou mot de passe incorrect.']);
        }

        $request->session()->regenerate();

        return response()->json($this->profil(Auth::guard('web')->user()));
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();      // la session est détruite
        $request->session()->regenerateToken(); // nouveau jeton CSRF

        return response()->json(['message' => 'Déconnecté.']);
    }

    public function me(Request $request)
    {
        return response()->json($this->profil($request->user()));
    }

    // PUT /api/me : modifier son nom et son email (et ses coordonnées s'il est propriétaire)
    public function modifierProfil(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($user->id)],
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:255',
        ]);

        DB::transaction(function () use ($user, $data) {
            $user->update(['name' => $data['name'], 'email' => $data['email']]);
            $user->proprietaire?->update([
                'telephone' => $data['telephone'] ?? null,
                'adresse' => $data['adresse'] ?? null,
            ]);
        });

        return response()->json($this->profil($user->fresh()));
    }

    // PUT /api/me/mot-de-passe : changer son mot de passe (l'ancien est exigé)
    public function changerMotDePasse(Request $request)
    {
        $data = $request->validate([
            'mot_de_passe_actuel' => 'required|current_password',
            'password' => 'required|string|min:8|confirmed|different:mot_de_passe_actuel',
        ]);

        $request->user()->update(['password' => $data['password']]);

        return response()->json(['message' => 'Mot de passe modifié.']);
    }

    // L'utilisateur + sa fiche (propriétaire ou jockey) selon son rôle
    private function profil(User $user): User
    {
        if ($user->role === User::PROPRIETAIRE) {
            $user->load('proprietaire');
            $user->gains_totaux = $user->proprietaire?->gainsTotaux() ?? 0;
        } elseif ($user->role === User::JOCKEY) {
            $user->load('jockey');
        }

        return $user;
    }
}
