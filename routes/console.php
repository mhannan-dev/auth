<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use App\Support\Acl\PermissionSummaryFormatter;
use App\Support\Acl\PermissionSyncService;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('permissions:sync {--dry-run : Preview permission changes without writing to the database}', function (PermissionSyncService $permissionSyncService) {
    $summary = $permissionSyncService->sync(
        dryRun: (bool) $this->option('dry-run'),
    );

    foreach (PermissionSummaryFormatter::lines($summary) as $line) {
        $this->info($line);
    }
})->purpose('Discover entities and sync ACL content types, permissions, and default assignments');
