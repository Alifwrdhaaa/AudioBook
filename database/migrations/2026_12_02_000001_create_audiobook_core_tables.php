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
        if (!Schema::hasTable('audiobook_settings')) {
            Schema::create('audiobook_settings', function (Blueprint $table) {
                $table->id();
                $table->string('app_title')->default('Petualangan Bahasa');
                $table->string('subject_label')->default('Bahasa Indonesia');
                $table->string('grade_label')->default('Kelas 5 SD');
                $table->string('footer_credit')->default('Bahasa Indonesia • Kelas 5 SD · Maziyah Zainiena');
                $table->string('bgm_audio_path')->nullable();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('audiobook_chapters')) {
            Schema::create('audiobook_chapters', function (Blueprint $table) {
                $table->id();
                $table->string('slug')->unique();
                $table->string('badge_text')->default('BELAJAR SAMBIL BERMAIN');
                $table->string('title');
                $table->string('subtitle')->nullable();
                $table->text('tagline')->nullable();
                $table->string('cover_image_path')->nullable();
                $table->string('opening_audio_path')->nullable();
                $table->json('objectives')->nullable();
                $table->string('objectives_audio_path')->nullable();
                $table->longText('learning_outcome')->nullable();
                $table->string('learning_outcome_audio_path')->nullable();
                $table->string('closing_title')->nullable();
                $table->text('closing_message')->nullable();
                $table->string('closing_audio_path')->nullable();
                $table->unsignedInteger('order_number')->default(1);
                $table->boolean('is_published')->default(true);
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('audiobook_lessons')) {
            Schema::create('audiobook_lessons', function (Blueprint $table) {
                $table->id();
                $table->foreignId('chapter_id')->constrained('audiobook_chapters')->cascadeOnDelete();
                $table->string('title');
                $table->string('subtitle')->nullable();
                $table->longText('content_html')->nullable();
                $table->string('highlight_title')->nullable();
                $table->text('highlight_body')->nullable();
                $table->json('interactive_cards')->nullable();
                $table->string('image_path')->nullable();
                $table->string('image_caption')->nullable();
                $table->string('video_path')->nullable();
                $table->string('audio_path')->nullable();
                $table->unsignedInteger('order_number')->default(1);
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('audiobook_quiz_questions')) {
            Schema::create('audiobook_quiz_questions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('chapter_id')->constrained('audiobook_chapters')->cascadeOnDelete();
                $table->text('question_text');
                $table->string('image_path')->nullable();
                $table->string('audio_path')->nullable();
                $table->text('explanation')->nullable();
                $table->unsignedInteger('order_number')->default(1);
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('audiobook_quiz_options')) {
            Schema::create('audiobook_quiz_options', function (Blueprint $table) {
                $table->id();
                $table->foreignId('question_id')->constrained('audiobook_quiz_questions')->cascadeOnDelete();
                $table->string('option_text');
                $table->string('color_key')->nullable();
                $table->boolean('is_correct')->default(false);
                $table->unsignedInteger('order_number')->default(1);
                $table->timestamps();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('audiobook_quiz_options');
        Schema::dropIfExists('audiobook_quiz_questions');
        Schema::dropIfExists('audiobook_lessons');
        Schema::dropIfExists('audiobook_chapters');
        Schema::dropIfExists('audiobook_settings');
    }
};

