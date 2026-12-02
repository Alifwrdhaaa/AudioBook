<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\AudiobookChapter;
use App\Models\AudiobookLesson;
use App\Models\AudiobookQuizQuestion;
use App\Models\AudiobookSetting;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function index(): View
    {
        $settings = AudiobookSetting::current();
        $chapters = AudiobookChapter::withCount(['lessons', 'quizQuestions'])
            ->orderBy('order_number')
            ->orderBy('id')
            ->get();

        $stats = [
            'chapters' => $chapters->count(),
            'published' => $chapters->where('is_published', true)->count(),
            'lessons' => AudiobookLesson::count(),
            'questions' => AudiobookQuizQuestion::count(),
        ];

        return view('guru.dashboard', compact('settings', 'chapters', 'stats'));
    }
}

