<?php

namespace App\Console\Commands;

use App\Support\Schema\TableCatalog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class ScaffoldTableCrud extends Command
{
    protected $signature = 'app:scaffold-table {table : Supported table from the catalog}';

    protected $description = 'Generate CRUD scaffolding stubs for an existing supported table.';

    public function handle(): int
    {
        $table = (string) $this->argument('table');
        $definition = TableCatalog::definition($table);

        $domain = Str::studly($definition['page']);
        $domainDir = app_path("Domain/{$domain}");
        $frontendDir = resource_path('js/domains/'.Str::kebab($definition['page']));

        File::ensureDirectoryExists("{$domainDir}/DTO");
        File::ensureDirectoryExists("{$domainDir}/Repositories");
        File::ensureDirectoryExists("{$domainDir}/Services");
        File::ensureDirectoryExists("{$frontendDir}/pages");
        File::ensureDirectoryExists("{$frontendDir}/components");
        File::ensureDirectoryExists("{$frontendDir}/schemas");

        $this->writeIfMissing("{$domainDir}/DTO/{$definition['model']}Data.php", $this->dtoStub($domain, $definition['model']));
        $this->writeIfMissing("{$domainDir}/Repositories/{$definition['model']}RepositoryInterface.php", $this->repositoryInterfaceStub($domain, $definition['model']));
        $this->writeIfMissing("{$domainDir}/Repositories/Eloquent{$definition['model']}Repository.php", $this->repositoryStub($domain, $definition['model']));
        $this->writeIfMissing("{$domainDir}/Services/{$definition['model']}Service.php", $this->serviceStub($domain, $definition['model']));
        $this->writeIfMissing("{$frontendDir}/pages/".Str::studly(Str::singular($definition['page']))."IndexPage.tsx", $this->pageStub($definition['name']));

        $this->info("Scaffolding prepared for [{$table}].");

        return self::SUCCESS;
    }

    private function writeIfMissing(string $path, string $contents): void
    {
        if (! File::exists($path)) {
            File::put($path, $contents);
        }
    }

    private function dtoStub(string $domain, string $model): string
    {
        return <<<PHP
<?php

namespace App\Domain\\{$domain}\DTO;

final readonly class {$model}Data
{
    public function __construct()
    {
    }
}
PHP;
    }

    private function repositoryInterfaceStub(string $domain, string $model): string
    {
        return <<<PHP
<?php

namespace App\Domain\\{$domain}\Repositories;

interface {$model}RepositoryInterface
{
}
PHP;
    }

    private function repositoryStub(string $domain, string $model): string
    {
        return <<<PHP
<?php

namespace App\Domain\\{$domain}\Repositories;

class Eloquent{$model}Repository implements {$model}RepositoryInterface
{
}
PHP;
    }

    private function serviceStub(string $domain, string $model): string
    {
        return <<<PHP
<?php

namespace App\Domain\\{$domain}\Services;

use App\Domain\\{$domain}\Repositories\\{$model}RepositoryInterface;

class {$model}Service
{
    public function __construct(
        private readonly {$model}RepositoryInterface \$repository,
    ) {
    }
}
PHP;
    }

    private function pageStub(string $name): string
    {
        return <<<TSX
export default function IndexPage() {
    return <div>{$name} scaffolded.</div>;
}
TSX;
    }
}
