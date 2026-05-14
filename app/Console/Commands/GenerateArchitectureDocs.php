<?php

namespace App\Console\Commands;

use App\Support\Schema\TableCatalog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

class GenerateArchitectureDocs extends Command
{
    protected $signature = 'app:generate-docs';

    protected $description = 'Generate architecture, catalog, ADR, checklist, and runbook docs from the supported tables.';

    public function handle(): int
    {
        File::ensureDirectoryExists(base_path('docs/architecture'));
        File::ensureDirectoryExists(base_path('docs/catalog'));
        File::ensureDirectoryExists(base_path('docs/adr'));
        File::ensureDirectoryExists(base_path('docs/runbooks'));

        File::put(base_path('docs/architecture/flow.md'), $this->architectureFlow());
        File::put(base_path('docs/architecture/table-data-flows.md'), $this->tableFlows());
        File::put(base_path('docs/catalog/components.md'), $this->componentCatalog());
        File::put(base_path('docs/adr/001-service-repository.md'), $this->adrServiceRepository());
        File::put(base_path('docs/adr/002-zod-laravel-rule-sync.md'), $this->adrValidation());
        File::put(base_path('docs/runbooks/setup.md'), $this->setupRunbook());
        File::put(base_path('docs/runbooks/deploy.md'), $this->deployRunbook());
        File::put(base_path('CONTRIBUTING.md'), $this->contributingGuide());
        File::put(base_path('PERFORMANCE_CHECKLIST.md'), $this->performanceChecklist());
        File::put(base_path('SECURITY_CHECKLIST.md'), $this->securityChecklist());

        $this->info('Documentation generated.');

        return self::SUCCESS;
    }

    private function architectureFlow(): string
    {
        return <<<'MD'
# Laravel -> Inertia -> React Flow

1. Route resolves to a thin controller.
2. `FormRequest` validates incoming write data.
3. Domain service handles business logic.
4. Repository maps persistence against existing tables only.
5. DTO/resource mapper shapes Inertia props.
6. React page loads route-split domain components.
7. Zod validates before submit; Laravel validates again on the server.
MD;
    }

    private function tableFlows(): string
    {
        $lines = ['# Data Flow Per Table', ''];

        foreach (TableCatalog::definitions() as $table => $definition) {
            $lines[] = "## {$definition['name']} (`{$table}`)";
            $lines[] = "- Model: `App\\\\Models\\\\{$definition['model']}`";
            $lines[] = "- Route surface: `/{$definition['route']}`";
            $lines[] = '- Columns: `'.implode('`, `', $definition['columns']).'`';
            $lines[] = '- DTO mapping lives under `app/Domain/.../DTO`';
            $lines[] = '- Frontend domain entry lives under `resources/js/domains/...`';
            $lines[] = '';
        }

        return implode(PHP_EOL, $lines);
    }

    private function componentCatalog(): string
    {
        return <<<'MD'
# Component Catalog

## Shared
- `AppLayout`
- `PageIntro`
- `SectionPanel`
- `MetricCard`
- `DataTable`

## Domain
- `domains/todos/components/TodoForm`
- `domains/todos/pages/TodoIndexPage`
- `domains/todos/pages/TodoCreatePage`
- `domains/todos/pages/TodoEditPage`
MD;
    }

    private function adrServiceRepository(): string
    {
        return <<<'MD'
# ADR 001: Service + Repository + DTO

- Status: Accepted
- Controllers are orchestration-only.
- Services own business rules, logging, and cache invalidation.
- Repositories isolate Eloquent persistence.
- DTOs map 1:1 to the existing tables only.
MD;
    }

    private function adrValidation(): string
    {
        return <<<'MD'
# ADR 002: Zod + Laravel Rule Sync

- Status: Accepted
- Laravel `FormRequest` remains the authoritative validation layer.
- Zod mirrors the same rules for fast client feedback.
- Rule changes must update both layers together.
MD;
    }

    private function setupRunbook(): string
    {
        return <<<'MD'
# Setup Runbook

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan permissions:sync
php artisan app:generate-docs
npm run build
php artisan serve
```
MD;
    }

    private function deployRunbook(): string
    {
        return <<<'MD'
# Deploy Runbook

```bash
php artisan down
composer install --no-dev --optimize-autoloader
npm ci
npm run build
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan event:cache
php artisan app:generate-docs
php artisan up
```
MD;
    }

    private function contributingGuide(): string
    {
        return <<<'MD'
# Contributing

## Guardrails
- Use only the existing database tables.
- Patch schema only against existing tables.
- Keep controllers thin and move behavior into services.
- Add DTO mappings for table-shaped data.
- Mirror validation in Laravel and Zod.

## Checks
```bash
npm run lint:check
npm run format:check
npm run types:check
composer test
php artisan app:generate-docs
```
MD;
    }

    private function performanceChecklist(): string
    {
        return <<<'MD'
# Performance Checklist

- Cache repeated read models with table tags.
- Keep `activity_logs` paginated and index-backed.
- Eager load ACL relations instead of repeated permission checks.
- Keep Vite route-based splitting enabled for Inertia pages.
- Build and validate docs after schema-bound feature changes.
MD;
    }

    private function securityChecklist(): string
    {
        return <<<'MD'
# Security Checklist

- Keep validation in FormRequests for all writes.
- Keep permission checks at controller boundaries.
- Use structured logging for domain mutations.
- Force HTTPS in production.
- Avoid exposing unnecessary table fields in Inertia props.
- Re-run authorization and validation checks in feature tests.
MD;
    }
}
