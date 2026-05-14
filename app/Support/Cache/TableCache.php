<?php

namespace App\Support\Cache;

use BadMethodCallException;
use Closure;
use Illuminate\Support\Facades\Cache;

class TableCache
{
    /**
     * @template TValue
     *
     * @param  array<int, string>  $tags
     * @param  Closure(): TValue  $callback
     * @return TValue
     */
    public static function remember(array $tags, string $key, int $seconds, Closure $callback): mixed
    {
        try {
            return Cache::tags($tags)->remember($key, $seconds, $callback);
        } catch (BadMethodCallException) {
            return Cache::remember($key, $seconds, $callback);
        }
    }

    /**
     * @param  array<int, string>  $tags
     */
    public static function flush(array $tags): void
    {
        try {
            Cache::tags($tags)->flush();
        } catch (BadMethodCallException) {
            Cache::flush();
        }
    }
}
