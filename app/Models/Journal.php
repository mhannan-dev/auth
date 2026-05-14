<?php

namespace App\Models;

use App\Traits\Accounting\HasVoucherNumber;
use Illuminate\Database\Eloquent\Model;

class Journal extends Model
{
    use HasVoucherNumber;

    const VOUCHER_PREFIX = 'JV';
    protected $fillable = [
        'date',
        'reference',
        'description',
        'created_by',
    ];

    protected $casts = [
        'date' => 'date',
    ];

    public function items()
    {
        return $this->hasMany(JournalItem::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
