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
        Schema::table('chapters', function (Blueprint $table) {
            if (!Schema::hasColumn('chapters', 'slug')) {
                $table->string('slug')->nullable()->unique()->after('title');
            }
            if (!Schema::hasColumn('chapters', 'learning_objectives')) {
                $table->json('learning_objectives')->nullable()->after('description');
            }
            if (!Schema::hasColumn('chapters', 'learning_outcomes')) {
                $table->json('learning_outcomes')->nullable()->after('learning_objectives');
            }
        });

        Schema::table('quiz_questions', function (Blueprint $table) {
            if (!Schema::hasColumn('quiz_questions', 'explanation')) {
                $table->text('explanation')->nullable()->after('question_type');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('chapters', function (Blueprint $table) {
            $columns = [];
            if (Schema::hasColumn('chapters', 'slug')) {
                $table->dropUnique(['slug']);
                $columns[] = 'slug';
            }
            if (Schema::hasColumn('chapters', 'learning_objectives')) {
                $columns[] = 'learning_objectives';
            }
            if (Schema::hasColumn('chapters', 'learning_outcomes')) {
                $columns[] = 'learning_outcomes';
            }
            if (!empty($columns)) {
                $table->dropColumn($columns);
            }
        });

        Schema::table('quiz_questions', function (Blueprint $table) {
            if (Schema::hasColumn('quiz_questions', 'explanation')) {
                $table->dropColumn('explanation');
            }
        });
    }
};

