<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Chapter extends Model
{
    use HasFactory;

    protected $fillable = [
        'subject_id',
        'title',
        'slug',
        'description',
        'learning_objectives',
        'learning_outcomes',
        'thumbnail',
        'order_number',
        'is_published',
    ];

    protected $casts = [
        'is_published' => 'boolean',
        'learning_objectives' => 'array',
        'learning_outcomes' => 'array',
    ];

    public function subject()
    {
        return $this->belongsTo(Subject::class, 'subject_id');
    }

    public function subChapters()
    {
        return $this->hasMany(SubChapter::class)->orderBy('order_number');
    }

    public function getRouteSlugAttribute(): string
    {
        if (!empty($this->slug)) {
            return $this->slug;
        }

        $titleSlug = Str::slug($this->title);
        return $titleSlug !== '' ? $this->id . '-' . $titleSlug : (string) $this->id;
    }
}
