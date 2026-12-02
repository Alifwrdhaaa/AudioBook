<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AudiobookQuizQuestion extends Model
{
    use HasFactory;

    protected $fillable = [
        'chapter_id',
        'question_text',
        'image_path',
        'audio_path',
        'explanation',
        'order_number',
    ];

    public function chapter(): BelongsTo
    {
        return $this->belongsTo(AudiobookChapter::class, 'chapter_id');
    }

    public function options(): HasMany
    {
        return $this->hasMany(AudiobookQuizOption::class, 'question_id')->orderBy('order_number')->orderBy('id');
    }
}

