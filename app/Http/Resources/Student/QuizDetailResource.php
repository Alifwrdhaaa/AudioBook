<?php

namespace App\Http\Resources\Student;

use App\Models\QuizAttempt;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Collection;

class QuizDetailResource extends JsonResource
{
    public function __construct(
        mixed $resource,
        private readonly Collection $attempts
    ) {
        parent::__construct($resource);
    }

    public function toArray(Request $request): array
    {
        $questions = $this->questions;
        if ($this->is_random_questions) {
            $questions = $questions->shuffle()->values();
        }

        $latestAttempt = $this->attempts->sortByDesc('attempt_number')->first();
        $bestScore = $this->attempts->whereNotNull('score')->max('score');
        $isPassed = $this->attempts->contains(fn (QuizAttempt $a) => (bool) $a->is_passed);
        $attemptsUsed = $this->attempts->count();
        $maxAttempt = max(1, (int) $this->max_attempt);

        $latestReview = null;
        if ($latestAttempt) {
            $latestAttempt->loadMissing('answers.question.options');
            $latestReview = [
                'attempt_id' => $latestAttempt->id,
                'attempt_number' => (int) $latestAttempt->attempt_number,
                'score' => $latestAttempt->score !== null ? (int) $latestAttempt->score : null,
                'is_passed' => (bool) $latestAttempt->is_passed,
                'feedback' => $latestAttempt->feedback,
                'items' => $latestAttempt->answers->map(function ($ans) {
                    $q = $ans->question;
                    $correctOpt = $q?->options->firstWhere('is_correct', true);
                    $selectedOpt = $q?->options->firstWhere('id', (int) $ans->answer_text);

                    return [
                        'question_id' => $ans->quiz_question_id,
                        'question' => $q?->question ?? '',
                        'question_type' => $q?->question_type ?? 'multiple_choice',
                        'selected_option_id' => $selectedOpt?->id,
                        'selected_text' => $selectedOpt?->option_text ?? $ans->answer_text,
                        'correct_option_id' => $correctOpt?->id,
                        'correct_text' => $correctOpt?->option_text,
                        'is_correct' => $ans->is_correct === null ? null : (bool) $ans->is_correct,
                        'explanation' => $q?->explanation,
                        'teacher_note' => $ans->teacher_note,
                    ];
                })->values(),
            ];
        }

        return [
            'id' => $this->id,
            'title' => $this->title,
            'chapter_slug' => $this->subChapter?->chapter?->route_slug,
            'chapter_title' => $this->subChapter?->chapter?->title,
            'subject_name' => $this->subChapter?->chapter?->subject?->name ?? 'Bahasa Indonesia',
            'passing_score' => (int) $this->passing_score,
            'max_attempt' => $maxAttempt,
            'attempts_used' => $attemptsUsed,
            'can_retry' => $attemptsUsed < $maxAttempt,
            'best_score' => $bestScore !== null ? (int) $bestScore : null,
            'is_passed' => $isPassed,
            'questions' => $questions->map(function ($question) {
                $options = $question->options;
                if ($this->is_random_answers) {
                    $options = $options->shuffle()->values();
                }

                return [
                    'id' => $question->id,
                    'question' => $question->question,
                    'question_type' => $question->question_type,
                    'options' => $options->map(fn ($opt) => [
                        'id' => $opt->id,
                        'option_text' => $opt->option_text,
                    ])->values(),
                ];
            })->values(),
            'latest_review' => $latestReview,
        ];
    }
}

