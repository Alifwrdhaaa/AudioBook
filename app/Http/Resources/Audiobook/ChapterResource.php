<?php

namespace App\Http\Resources\Audiobook;

use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ChapterResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $objectives = collect($this->objectives ?? [])
            ->values()
            ->map(function ($item, int $idx) {
                $colors = ['mint', 'blue', 'yellow', 'peach'];

                return [
                    'number' => (string) ($item['number'] ?? str_pad((string) ($idx + 1), 2, '0', STR_PAD_LEFT)),
                    'title' => (string) ($item['title'] ?? ('Tujuan ' . ($idx + 1))),
                    'description' => (string) ($item['description'] ?? ''),
                    'color' => (string) ($item['color'] ?? $colors[$idx % count($colors)]),
                ];
            })
            ->all();

        $lessons = $this->lessons->map(function ($lesson) {
            $plainText = trim(preg_replace(
                '/\s+/u',
                ' ',
                html_entity_decode(strip_tags((string) $lesson->content_html), ENT_QUOTES | ENT_HTML5, 'UTF-8')
            ) ?? '');

            $narrationParts = array_filter([
                $lesson->title,
                $lesson->subtitle,
                $plainText,
                $lesson->highlight_body ? ($lesson->highlight_title . ': ' . $lesson->highlight_body) : null,
            ]);

            $isYoutube = MediaUrl::isExternalUrl($lesson->video_path);

            return [
                'id' => $lesson->id,
                'title' => $lesson->title,
                'subtitle' => $lesson->subtitle,
                'content_html' => $lesson->content_html,
                'highlight_title' => $lesson->highlight_title,
                'highlight_body' => $lesson->highlight_body,
                'interactive_cards' => $lesson->interactive_cards ?? [],
                'image_url' => MediaUrl::resolve($lesson->image_path),
                'image_caption' => $lesson->image_caption,
                'video_url' => $isYoutube ? MediaUrl::toYoutubeEmbed($lesson->video_path) : MediaUrl::resolve($lesson->video_path),
                'is_youtube' => $isYoutube,
                'audio_url' => MediaUrl::resolve($lesson->audio_path),
                'narration_text' => implode('. ', $narrationParts),
                'order_number' => (int) $lesson->order_number,
            ];
        })->values();

        $questions = $this->quizQuestions->map(function ($q) {
            return [
                'id' => $q->id,
                'question_text' => $q->question_text,
                'image_url' => MediaUrl::resolve($q->image_path),
                'audio_url' => MediaUrl::resolve($q->audio_path),
                'explanation' => $q->explanation,
                'order_number' => (int) $q->order_number,
                'options' => $q->options->map(fn ($opt) => [
                    'id' => $opt->id,
                    'option_text' => $opt->option_text,
                    'color_key' => $opt->color_key ?: 'blue',
                    'is_correct' => (bool) $opt->is_correct,
                ])->values(),
            ];
        })->values();

        $lessonPageCount = max(1, $lessons->count());
        $quizPageCount = $questions->count() > 0 ? 2 : 0; // Kuis + Hasil Kuismu
        $totalPages = 3 + $lessonPageCount + $quizPageCount + 1; // Home + Tujuan + Capaian + Materi(N) + Kuis(0|2) + Penutup

        $objectivesNarration = collect($objectives)
            ->map(fn (array $o) => 'Tujuan ' . $o['number'] . ': ' . $o['title'] . '. ' . $o['description'])
            ->implode(' ');

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'badge_text' => $this->badge_text,
            'title' => $this->title,
            'subtitle' => $this->subtitle,
            'tagline' => $this->tagline,
            'cover_image_url' => MediaUrl::resolve($this->cover_image_path),
            'opening_audio_url' => MediaUrl::resolve($this->opening_audio_path),
            'opening_narration_text' => trim($this->title . '. ' . ($this->subtitle ?? '') . '. ' . ($this->tagline ?? '')),
            'objectives' => $objectives,
            'objectives_audio_url' => MediaUrl::resolve($this->objectives_audio_path),
            'objectives_narration_text' => $objectivesNarration ?: 'Tujuan pembelajaran untuk bab ' . $this->title,
            'learning_outcome' => $this->learning_outcome,
            'learning_outcome_audio_url' => MediaUrl::resolve($this->learning_outcome_audio_path),
            'learning_outcome_narration_text' => trim((string) ($this->learning_outcome ?? '')),
            'closing_title' => $this->closing_title ?: 'Selamat, Petualangan Selesai!',
            'closing_message' => $this->closing_message ?: 'Terima kasih sudah belajar dengan semangat hari ini.',
            'closing_audio_url' => MediaUrl::resolve($this->closing_audio_path),
            'closing_narration_text' => trim(($this->closing_title ?? 'Penutup') . '. ' . ($this->closing_message ?? '')),
            'order_number' => (int) $this->order_number,
            'lessons' => $lessons,
            'quiz_questions' => $questions,
            'total_pages' => $totalPages,
        ];
    }
}

