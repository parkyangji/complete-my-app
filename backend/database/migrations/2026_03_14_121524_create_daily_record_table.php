<?php

use App\Enums\GoalConditionType;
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
        Schema::create('daily_record', function (Blueprint $table) {
            $table->id('daily_record_id');
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // $table->string('selected_condition')->nullable();
            $table->enum('selected_condition_type', array_column(GoalConditionType::cases(), 'value'));
            $table->boolean('is_success')->nullable();
            $table->string('memo', 255)->nullable();
            
            $table->date('record_date');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('daily_record');
    }
};
