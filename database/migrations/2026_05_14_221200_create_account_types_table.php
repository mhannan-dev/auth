<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('account_types', function (Blueprint $column) {
            $column->id();
            $column->string('name');
            $column->string('code')->unique();
            $column->text('description')->nullable();
            $column->enum('normal_balance', ['debit', 'credit'])->default('debit');
            $column->boolean('is_active')->default(true);
            $column->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('account_types');
    }
};
