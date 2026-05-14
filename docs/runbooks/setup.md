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
