<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpException;

trait AuthorizesAclAccess
{
    protected function ensurePermission(Request $request, string $permission, ?string $message = null): void
    {
        $user = $request->user();

        if (! $user || ! $user->hasPermission($permission)) {
            throw new HttpException(403, $message ?? 'You do not have the required permission for this area.');
        }
    }

    /**
     * @param  array<int, string>  $permissions
     */
    protected function ensureAllPermissions(Request $request, array $permissions, ?string $message = null): void
    {
        $user = $request->user();

        if (! $user || ! $user->hasAllPermissions($permissions)) {
            throw new HttpException(403, $message ?? 'You do not have the required permissions for this area.');
        }
    }
}
