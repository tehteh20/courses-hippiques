<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Jockey;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Gestion des comptes par l'administrateur
class UserController extends Controller
{
    public function index()
    {
        return User::with(['proprietaire', 'jockey'])->orderBy('role')->orderBy('name')->get();
    }

    // Crée un compte ADMIN, ou un compte JOCKEY relié à une fiche jockey existante
    // (les propriétaires s'inscrivent eux-mêmes)
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:150|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => 'required|in:ADMIN,JOCKEY',
            'jockey_id' => 'required_if:role,JOCKEY|nullable|exists:jockeys,id',
        ]);

        if ($data['role'] === User::JOCKEY && Jockey::find($data['jockey_id'])->user_id) {
            return response()->json(['message' => 'Ce jockey a déjà un compte.'], 422);
        }

        $user = DB::transaction(function () use ($data) {
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'role' => $data['role'],
            ]);
            if ($data['role'] === User::JOCKEY) {
                Jockey::whereKey($data['jockey_id'])->update(['user_id' => $user->id]);
            }

            return $user;
        });

        return response()->json($user->load('jockey'), 201);
    }

    public function destroy(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez pas supprimer votre propre compte.'], 422);
        }
        $user->delete();

        return response()->noContent();
    }
}
