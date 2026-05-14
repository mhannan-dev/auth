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
