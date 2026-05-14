<?php

namespace Acl\Database;

use Illuminate\Database\Capsule\Manager as Capsule;
use Illuminate\Events\Dispatcher;
use Illuminate\Container\Container;

class Connection
{
    private static ?Capsule $capsule = null;

    public static function boot(string $databasePath = null): Capsule
    {
        if (static::$capsule !== null) {
            return static::$capsule;
        }

        $databasePath = $databasePath ?? __DIR__ . '/../../database/acl.sqlite';
        $databasePath = str_replace('/', DIRECTORY_SEPARATOR, $databasePath);

        $databaseDir = dirname($databasePath);
        if (!is_dir($databaseDir)) {
            mkdir($databaseDir, 0755, true);
        }

        if (!file_exists($databasePath)) {
            touch($databasePath);
        }

        $capsule = new Capsule;

        $capsule->addConnection([
            'driver' => 'sqlite',
            'database' => $databasePath,
            'prefix' => '',
            'foreign_key_constraints' => true,
        ]);

        $capsule->setEventDispatcher(new Dispatcher(new Container));
        $capsule->setAsGlobal();
        $capsule->bootEloquent();

        static::$capsule = $capsule;

        return $capsule;
    }

    public static function capsule(): Capsule
    {
        if (static::$capsule === null) {
            throw new \RuntimeException('Database not booted. Call Connection::boot() first.');
        }

        return static::$capsule;
    }

    public static function schema(): \Illuminate\Database\Schema\Builder
    {
        return static::capsule()->schema();
    }

    public static function connection(): \Illuminate\Database\Connection
    {
        return static::capsule()->getConnection();
    }
}
