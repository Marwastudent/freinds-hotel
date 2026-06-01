<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ForgotPasswordRequest;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            'name' => $request->string('name'),
            'email' => $request->string('email'),
            'password' => Hash::make($request->string('password')),
        ]);

        $defaultRole = User::count() === 1
            ? Role::firstOrCreate(['slug' => 'administrateur'], ['name' => 'Administrateur', 'description' => 'Role administrateur'])
            : Role::firstOrCreate(['slug' => 'client'], ['name' => 'Client', 'description' => 'Role client']);

        if ($defaultRole) {
            $user->roles()->attach($defaultRole);
        }

        if ($defaultRole?->slug === 'client') {
            $user->client()->create([
                'nom' => $request->string('nom'),
                'prenom' => $request->string('prenom'),
                'date_naissance' => $request->date('date_naissance')?->toDateString(),
                'email' => $request->string('email'),
                'adresse' => $request->input('adresse'),
                'piece_identite' => $request->string('piece_identite'),
            ]);
        }

        return response()->json([
            'user' => new UserResource($this->ensureClientAccount($user)->load('roles')),
            'token' => $user->createToken('hotel-api')->plainTextToken,
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => 'Les identifiants sont invalides.',
            ]);
        }

        return response()->json([
            'user' => new UserResource($this->ensureClientAccount($user)->load('roles')),
            'token' => $user->createToken('hotel-api')->plainTextToken,
        ]);
    }

    public function me(): UserResource
    {
        return new UserResource($this->ensureClientAccount(request()->user())->load('roles'));
    }

    public function logout(): JsonResponse
    {
        request()->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $status = Password::sendResetLink($request->only('email'));

        return response()->json([
            'message' => __($status),
        ]);
    }

    private function ensureClientAccount(User $user): User
    {
        if (! $user->roles()->exists()) {
            $clientRole = Role::firstOrCreate(
                ['slug' => 'client'],
                ['name' => 'Client', 'description' => 'Role client'],
            );
            $user->roles()->syncWithoutDetaching([$clientRole->id]);
        }

        if ($user->hasRole('client') && ! $user->client()->exists()) {
            $parts = preg_split('/\s+/', trim($user->name), 2) ?: [];

            $user->client()->create([
                'prenom' => $parts[0] ?? 'Client',
                'nom' => $parts[1] ?? $user->name,
                'email' => $user->email,
            ]);
        }

        return $user->fresh();
    }
}
