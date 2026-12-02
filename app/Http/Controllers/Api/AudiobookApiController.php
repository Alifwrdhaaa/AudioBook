<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\Audiobook\ChapterResource;
use App\Models\AudiobookChapter;
use App\Models\AudiobookSetting;
use App\Support\MediaUrl;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AudiobookApiController extends Controller
{
    public function bootstrap(Request $request): JsonResponse
    {
        $settings = AudiobookSetting::current();

        $chapters = AudiobookChapter::where('is_published', true)
            ->with(['lessons', 'quizQuestions.options'])
            ->orderBy('order_number')
            ->orderBy('id')
            ->get();

        return response()->json([
            'settings' => [
                'app_title' => $settings->app_title,
                'subject_label' => $settings->subject_label,
                'grade_label' => $settings->grade_label,
                'footer_credit' => $settings->footer_credit,
                'bgm_audio_url' => MediaUrl::resolve($settings->bgm_audio_path),
            ],
            'chapters' => $chapters->map(fn (AudiobookChapter $ch) => (new ChapterResource($ch))->resolve($request))->values(),
        ]);
    }

    public function showChapter(Request $request, string $slug): JsonResponse
    {
        $chapter = AudiobookChapter::where('slug', $slug)
            ->where('is_published', true)
            ->with(['lessons', 'quizQuestions.options'])
            ->firstOrFail();

        return response()->json([
            'chapter' => (new ChapterResource($chapter))->resolve($request),
        ]);
    }
}

