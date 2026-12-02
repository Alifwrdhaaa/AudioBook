<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AudiobookSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'app_title',
        'subject_label',
        'grade_label',
        'footer_credit',
        'bgm_audio_path',
    ];

    public static function current(): self
    {
        return self::firstOrCreate(
            ['id' => 1],
            [
                'app_title' => 'Petualangan Bahasa',
                'subject_label' => 'Bahasa Indonesia',
                'grade_label' => 'Kelas 5 SD',
                'footer_credit' => 'Bahasa Indonesia • Kelas 5 SD · Maziyah Zainiena',
            ]
        );
    }
}

