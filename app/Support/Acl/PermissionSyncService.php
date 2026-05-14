<?php

namespace App\Support\Acl;

use App\Models\ContentType;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class PermissionSyncService
{
    public function sync(bool $dryRun = false): array
    {
        $definitions = $this->definitions();

        $summary = [
            'content_types_created' => 0,
            'content_types_updated' => 0,
            'permissions_created' => 0,
            'permissions_updated' => 0,
            'group_assignments_added' => 0,
            'user_assignments_added' => 0,
            'definitions' => $definitions->count(),
            'permissions' => 0,
        ];

        $permissionMap = collect();

        foreach ($definitions as $definition) {
            $contentType = ContentType::query()->firstWhere([
                'app_label' => $definition['module'],
                'model' => $definition['model'],
            ]);

            if (! $contentType) {
                $summary['content_types_created']++;

                if (! $dryRun) {
                    $contentType = ContentType::query()->create([
                        'app_label' => $definition['module'],
                        'model' => $definition['model'],
                    ]);
                }
            } elseif ($contentType->app_label !== $definition['module'] || $contentType->model !== $definition['model']) {
                $summary['content_types_updated']++;

                if (! $dryRun) {
                    $contentType->update([
                        'app_label' => $definition['module'],
                        'model' => $definition['model'],
                    ]);
                }
            }

            foreach ($definition['permissions'] as $permissionDefinition) {
                $summary['permissions']++;

                $attributes = [
                    'content_type_id' => $contentType?->id,
                    'codename' => $permissionDefinition['codename'],
                ];

                $permission = $contentType
                    ? Permission::query()->firstWhere($attributes)
                    : null;

                if (! $permission) {
                    $summary['permissions_created']++;

                    if (! $dryRun && $contentType) {
                        $permission = Permission::query()->create([
                            ...$attributes,
                            'name' => $permissionDefinition['name'],
                        ]);
                    }
                } elseif ($permission->name !== $permissionDefinition['name']) {
                    $summary['permissions_updated']++;

                    if (! $dryRun) {
                        $permission->update([
                            'name' => $permissionDefinition['name'],
                        ]);
                    }
                }

                if ($permission) {
                    $permissionMap->put($permission->codename, $permission);
                }
            }
        }

        if (! $dryRun) {
            $permissionMap = Permission::query()->get()->keyBy('codename');
        }

        $assignmentSummary = $this->syncAssignments($permissionMap, $dryRun);

        return [
            ...$summary,
            ...$assignmentSummary,
        ];
    }

    public function definitions(): Collection
    {
        $configuredEntities = collect(config('acl.entities', []));
        $discoveredModels = $this->discoverModelClasses();

        $entityDefinitions = $discoveredModels
            ->map(function (string $modelClass) use ($configuredEntities): array {
                $entityConfig = $configuredEntities->get($modelClass, []);

                return $this->buildEntityDefinition($modelClass, $entityConfig);
            });

        $configuredOnlyDefinitions = $configuredEntities
            ->keys()
            ->reject(fn (string $modelClass) => $discoveredModels->contains($modelClass))
            ->map(fn (string $modelClass) => $this->buildEntityDefinition($modelClass, $configuredEntities->get($modelClass, [])));

        $resourceDefinitions = collect(config('acl.resources', []))
            ->map(function (array $resource): array {
                return [
                    'module' => $resource['module'],
                    'model' => $resource['model'],
                    'permissions' => collect($resource['permissions'])
                        ->map(fn (array $permission) => [
                            'codename' => $permission['codename'],
                            'name' => $permission['name'],
                        ])
                        ->values()
                        ->all(),
                ];
            });

        return $entityDefinitions
            ->merge($configuredOnlyDefinitions)
            ->merge($resourceDefinitions)
            ->unique(fn (array $definition) => "{$definition['module']}.{$definition['model']}")
            ->values();
    }

    protected function syncAssignments(Collection $permissionsByCodename, bool $dryRun): array
    {
        $groupAssignmentsAdded = 0;
        $userAssignmentsAdded = 0;

        foreach (config('acl.assignments.groups', []) as $groupName => $codenames) {
            $group = Group::query()->firstWhere('name', $groupName);

            if (! $group) {
                continue;
            }

            $permissionIds = $this->resolvePermissionIds($permissionsByCodename, $codenames);
            $existingIds = $group->permissions()->pluck('permissions.id')->all();
            $missingIds = array_values(array_diff($permissionIds, $existingIds));
            $groupAssignmentsAdded += count($missingIds);

            if (! $dryRun && $missingIds !== []) {
                $group->permissions()->syncWithoutDetaching($missingIds);
            }
        }

        foreach (config('acl.assignments.users', []) as $username => $codenames) {
            $user = User::query()->firstWhere('username', $username);

            if (! $user) {
                continue;
            }

            $permissionIds = $this->resolvePermissionIds($permissionsByCodename, $codenames);
            $existingIds = $user->permissions()->pluck('permissions.id')->all();
            $missingIds = array_values(array_diff($permissionIds, $existingIds));
            $userAssignmentsAdded += count($missingIds);

            if (! $dryRun && $missingIds !== []) {
                $user->permissions()->syncWithoutDetaching($missingIds);
            }
        }

        return [
            'group_assignments_added' => $groupAssignmentsAdded,
            'user_assignments_added' => $userAssignmentsAdded,
        ];
    }

    protected function resolvePermissionIds(Collection $permissionsByCodename, array $codenames): array
    {
        if (in_array('*', $codenames, true)) {
            return $permissionsByCodename->pluck('id')->filter()->values()->all();
        }

        return collect($codenames)
            ->map(fn (string $codename) => $permissionsByCodename->get($codename)?->id)
            ->filter()
            ->values()
            ->all();
    }

    protected function discoverModelClasses(): Collection
    {
        $path = config('acl.discovery.path');
        $namespace = trim(config('acl.discovery.namespace', 'App\\Models'), '\\');
        $excludedModels = collect(config('acl.discovery.exclude', []));

        return collect(File::allFiles($path))
            ->filter(fn ($file) => $file->getExtension() === 'php')
            ->map(function ($file) use ($path, $namespace): string {
                $relativePath = str_replace([$path.DIRECTORY_SEPARATOR, '.php', '/', '\\'], ['', '', '\\', '\\'], $file->getPathname());

                return $namespace.'\\'.$relativePath;
            })
            ->filter(fn (string $className) => class_exists($className))
            ->filter(fn (string $className) => is_subclass_of($className, Model::class))
            ->reject(fn (string $className) => $excludedModels->contains($className))
            ->values();
    }

    protected function buildEntityDefinition(string $modelClass, array $entityConfig): array
    {
        $modelSlug = $entityConfig['model'] ?? Str::snake(class_basename($modelClass));
        $module = $entityConfig['module'] ?? $this->inferModule($modelClass);
        $permissions = $entityConfig['permissions'] ?? $this->defaultPermissions($modelSlug);

        return [
            'module' => $module,
            'model' => $modelSlug,
            'permissions' => collect($permissions)
                ->map(function (array|string $permission) use ($modelSlug): array {
                    if (is_string($permission)) {
                        return [
                            'codename' => "{$permission}_{$modelSlug}",
                            'name' => 'Can '.str_replace('_', ' ', "{$permission} {$modelSlug}"),
                        ];
                    }

                    return [
                        'codename' => $permission['codename'],
                        'name' => $permission['name'],
                    ];
                })
                ->values()
                ->all(),
        ];
    }

    protected function inferModule(string $modelClass): string
    {
        $namespace = trim(config('acl.discovery.namespace', 'App\\Models'), '\\');
        $relativeClass = Str::after($modelClass, $namespace.'\\');

        if ($relativeClass === $modelClass || ! str_contains($relativeClass, '\\')) {
            return config('acl.discovery.default_module', 'app');
        }

        return Str::snake(Str::before($relativeClass, '\\'));
    }

    protected function defaultPermissions(string $modelSlug): array
    {
        return collect(config('acl.discovery.default_permissions', []))
            ->map(fn (string $action) => [
                'codename' => "{$action}_{$modelSlug}",
                'name' => 'Can '.str_replace('_', ' ', "{$action} {$modelSlug}"),
            ])
            ->all();
    }
}
