<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AudiobookLesson extends Model
{
    use HasFactory;

    protected $fillable = [
        'chapter_id',
        'title',
        'subtitle',
        'content_html',
        'highlight_title',
        'highlight_body',
        'interactive_cards',
        'image_path',
        'image_caption',
        'video_path',
        'audio_path',
        'order_number',
    ];

    protected $casts = [
        'interactive_cards' => 'array',
    ];

    public function chapter(): BelongsTo
    {
        return $this->belongsTo(AudiobookChapter::class, 'chapter_id');
    }
}

