<?php

namespace App\Http\Controllers;

use App\Domain\Profiles\Services\ProfileService;
use App\Http\Requests\Profile\UpdatePasswordRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function __construct(
        private readonly ProfileService $profileService,
    ) {
    }

    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit');
    }

    public function update(UpdateProfileRequest $request): RedirectResponse
    {
        $this->profileService->update(
            $request->user(),
            $request->profileData(),
            $request->file('avatar'),
        );

        return back()->with('status', 'Profile updated successfully.');
    }

    public function editPassword(Request $request): Response
    {
        return Inertia::render('Profile/Password');
    }

    public function updatePassword(UpdatePasswordRequest $request): RedirectResponse
    {
        $this->profileService->updatePassword($request->user(), $request->validated('password'));

        return back()->with('status', 'Password updated successfully.');
    }
}
