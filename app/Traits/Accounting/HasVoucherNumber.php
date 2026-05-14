<?php

namespace App\Traits\Accounting;

use Illuminate\Support\Str;

trait HasVoucherNumber
{
    public static function bootHasVoucherNumber()
    {
        static::creating(function ($model) {
            if (empty($model->reference)) {
                $model->reference = static::generateVoucherNumber();
            }
        });
    }

    public static function generateVoucherNumber(): string
    {
        $prefix = static::getVoucherPrefix();
        $date = now()->format('Ymd');
        
        // Find the latest record for today
        $latest = static::where('reference', 'LIKE', "{$prefix}-{$date}-%")
            ->orderBy('id', 'desc')
            ->first();

        if (!$latest) {
            $number = 1;
        } else {
            $parts = explode('-', $latest->reference);
            $lastNumber = (int) end($parts);
            $number = $lastNumber + 1;
        }

        return sprintf("%s-%s-%04d", $prefix, $date, $number);
    }

    protected static function getVoucherPrefix(): string
    {
        return defined('static::VOUCHER_PREFIX') ? static::VOUCHER_PREFIX : 'JV';
    }
}
