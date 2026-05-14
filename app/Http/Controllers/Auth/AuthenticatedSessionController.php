<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Throwable;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    public function create(Request $request): Response|RedirectResponse
    {
        if ($request->user()) {
            return redirect()->route('dashboard');
        }

    return Inertia::render('Auth/Login');
    }

    public function store(LoginRequest $request): RedirectResponse
    {
        try {
            $credentials = $request->credentials();

            $user = User::query()
                ->where('username', $credentials['username'])
                ->orWhere('email', $credentials['username'])
                ->first();

            if (! $user || ! Hash::check($credentials['password'], $user->password)) {
                throw ValidationException::withMessages([
                    'username' => 'The provided credentials are incorrect.',
                ]);
            }

            if (! $user->is_active) {
                throw ValidationException::withMessages([
                    'username' => 'This account is inactive. Please contact an administrator.',
                ]);
            }

            Auth::login($user, (bool) ($credentials['remember'] ?? false));

            $request->session()->regenerate();

            $user->forceFill([
                'last_login' => now(),
            ])->save();

            return redirect()->intended(route('dashboard'))
                ->with('status', "Welcome back, {$user->name}.");
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (Throwable $exception) {
            Log::error('Login attempt failed unexpectedly.', [
                'username' => $request->input('username'),
                'exception' => $exception,
            ]);
            return back()
                ->withInput($request->except('password'))
                ->withErrors([
                    'username' => 'We could not sign you in right now. Please try again.',
                ]);
        }
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login')->with('status', 'You have been signed out.');
    }
}
