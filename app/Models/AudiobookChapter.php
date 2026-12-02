<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AudiobookChapter extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'badge_text',
        'title',
        'subtitle',
        'tagline',
        'cover_image_path',
        'opening_audio_path',
        'objectives',
        'objectives_audio_path',
        'learning_outcome',
        'learning_outcome_audio_path',
        'closing_title',
        'closing_message',
        'closing_audio_path',
        'order_number',
        'is_published',
    ];

    protected $casts = [
        'objectives' => 'array',
        'is_published' => 'boolean',
    ];

    public function lessons(): HasMany
    {
        return $this->hasMany(AudiobookLesson::class, 'chapter_id')->orderBy('order_number')->orderBy('id');
    }

    public function quizQuestions(): HasMany
    {
        return $this->hasMany(AudiobookQuizQuestion::class, 'chapter_id')->orderBy('order_number')->orderBy('id');
    }
}

