<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\ContentTypeController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GroupController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\TodoController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/', [AuthenticatedSessionController::class, 'create'])->name('home');

Route::middleware('guest')->group(function () {
    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('login', [AuthenticatedSessionController::class, 'store']);
});

    Route::middleware('auth')->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');
        Route::get('users', [UserController::class, 'index'])->name('users.index');
        Route::get('users/create', [UserController::class, 'create'])->name('users.create');
        Route::post('users', [UserController::class, 'store'])->name('users.store');
        Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
        Route::get('users/{user}/access', [UserController::class, 'editAccess'])->name('users.access.edit');
        Route::put('users/{user}/access', [UserController::class, 'syncAccess'])->name('users.access.sync');
    Route::get('groups', [GroupController::class, 'index'])->name('groups.index');
    Route::put('groups/{group}/permissions', [GroupController::class, 'syncPermissions'])->name('groups.permissions.sync');
    Route::get('permissions', [PermissionController::class, 'index'])->name('permissions.index');
    Route::get('content-types', [ContentTypeController::class, 'index'])->name('content-types.index');
    Route::get('activity-logs', [ActivityLogController::class, 'index'])->name('activity-logs.index');
    Route::get('profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::get('profile/password', [ProfileController::class, 'editPassword'])->name('profile.password.edit');
    Route::put('profile/password', [ProfileController::class, 'updatePassword'])->name('profile.password.update');
    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
    Route::delete('todos/destroy-many', [TodoController::class, 'destroyMany'])->name('todos.destroy.many');
    Route::resource('todos', TodoController::class)->names('todos');
    Route::resource('account-types', \App\Http\Controllers\Accounting\AccountTypeController::class);
    Route::resource('accounts', \App\Http\Controllers\Accounting\AccountController::class);
    Route::resource('journals', \App\Http\Controllers\Accounting\JournalController::class);
});
