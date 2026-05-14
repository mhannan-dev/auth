<?php

namespace App\Providers;

use App\Domain\ActivityLogs\Repositories\ActivityLogRepositoryInterface;
use App\Domain\ActivityLogs\Repositories\EloquentActivityLogRepository;
use App\Domain\ContentTypes\Repositories\ContentTypeRepositoryInterface;
use App\Domain\ContentTypes\Repositories\EloquentContentTypeRepository;
use App\Domain\Dashboard\Repositories\DashboardRepositoryInterface;
use App\Domain\Dashboard\Repositories\EloquentDashboardRepository;
use App\Domain\Groups\Repositories\EloquentGroupRepository;
use App\Domain\Groups\Repositories\GroupRepositoryInterface;
use App\Domain\Permissions\Repositories\EloquentPermissionRepository;
use App\Domain\Permissions\Repositories\PermissionRepositoryInterface;
use App\Domain\Profiles\Repositories\EloquentProfileRepository;
use App\Domain\Profiles\Repositories\ProfileRepositoryInterface;
use App\Domain\Todos\Repositories\EloquentTodoRepository;
use App\Domain\Todos\Repositories\TodoRepositoryInterface;
use App\Domain\Users\Repositories\EloquentUserRepository;
use App\Domain\Users\Repositories\UserRepositoryInterface;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(ActivityLogRepositoryInterface::class, EloquentActivityLogRepository::class);
        $this->app->bind(ContentTypeRepositoryInterface::class, EloquentContentTypeRepository::class);
        $this->app->bind(DashboardRepositoryInterface::class, EloquentDashboardRepository::class);
        $this->app->bind(GroupRepositoryInterface::class, EloquentGroupRepository::class);
        $this->app->bind(PermissionRepositoryInterface::class, EloquentPermissionRepository::class);
        $this->app->bind(ProfileRepositoryInterface::class, EloquentProfileRepository::class);
        $this->app->bind(TodoRepositoryInterface::class, EloquentTodoRepository::class);
        $this->app->bind(UserRepositoryInterface::class, EloquentUserRepository::class);
        $this->app->bind(
            \App\Domain\Accounting\AccountTypes\Repositories\AccountTypeRepositoryInterface::class,
            \App\Domain\Accounting\AccountTypes\Repositories\EloquentAccountTypeRepository::class
        );
        $this->app->bind(
            \App\Domain\Accounting\Accounts\Repositories\AccountRepositoryInterface::class,
            \App\Domain\Accounting\Accounts\Repositories\EloquentAccountRepository::class
        );
        $this->app->bind(
            \App\Domain\Accounting\Journals\Repositories\JournalRepositoryInterface::class,
            \App\Domain\Accounting\Journals\Repositories\EloquentJournalRepository::class
        );
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        if (app()->isProduction()) {
            URL::forceScheme('https');
        }

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
