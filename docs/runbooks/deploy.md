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
