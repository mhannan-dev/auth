<?php

namespace App\Logging;

class RequestContextProcessor
{
    /**
     * @param  array<string, mixed>  $record
     * @return array<string, mixed>
     */
    public function __invoke(array $record): array
    {
        $request = request();

        $record['extra']['request_id'] = $request?->header('X-Request-Id');
        $record['extra']['route'] = $request?->route()?->getName();
        $record['extra']['method'] = $request?->method();
        $record['extra']['url'] = $request?->fullUrl();
        $record['extra']['user_id'] = auth()->id();

        return $record;
    }
}
