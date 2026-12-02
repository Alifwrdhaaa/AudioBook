<?php

namespace App\Support;

use App\Models\Chapter;
use App\Models\Material;
use App\Models\Progress;
use App\Models\QuizAttempt;
use Illuminate\Support\Collection;

class ModuleStageMapper
{
    /**
     * Parse Quill HTML content and extract optional embedded storybook interactive JSON.
     */
    public static function parseMaterialContent(?string $rawContent): array
    {
        $content = $rawContent ?? '';
        $interactiveData = null;

        if ($content !== '' && preg_match('/<script\b[^>]*data-storybook-interactive[^>]*>(.*?)<\/script>/is', $content, $matches)) {
            $decoded = json_decode(trim($matches[1]), true);
            if (is_array($decoded)) {
                $interactiveData = $decoded;
            }
            $content = preg_replace('/<script\b[^>]*data-storybook-interactive[^>]*>.*?<\/script>/is', '', $content) ?? $content;
        }

        $plainText = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($content), ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');

        return [
            'html_content' => trim($content),
            'interactive_data' => $interactiveData,
            'narration_text' => $plainText,
        ];
    }

    /**
     * Map a Chapter into structured 5-stage Petualangan Bahasa data.
     */
    public static function buildStages(Chapter $chapter, Collection $progressByMaterialId, Collection $attemptsByQuizId): array
    {
        $allMaterials = collect();
        $allQuizzes = collect();

        foreach ($chapter->subChapters as $subChapter) {
            foreach ($subChapter->materials as $material) {
                $material->setRelation('subChapter', $subChapter);
                $allMaterials->push($material);
            }
            foreach ($subChapter->quizzes as $quiz) {
                if ($quiz->is_published) {
                    $quiz->setRelation('subChapter', $subChapter);
                    $allQuizzes->push($quiz);
                }
            }
        }

        $objectiveMaterials = $allMaterials->filter(fn (Material $m) => self::matchesTitle($m->title, 'tujuan'));
        $outcomeMaterials = $allMaterials->filter(fn (Material $m) => self::matchesTitle($m->title, 'capaian|kompetensi'));

        $tujuanItems = self::buildObjectives($chapter, $objectiveMaterials);
        $capaianItems = self::buildOutcomes($chapter, $outcomeMaterials, $allQuizzes);

        $coreMaterials = $allMaterials->reject(function (Material $m) use ($objectiveMaterials, $outcomeMaterials) {
            return $objectiveMaterials->contains('id', $m->id) || $outcomeMaterials->contains('id', $m->id);
        })->values();

        if ($coreMaterials->isEmpty() && $allMaterials->isNotEmpty()) {
            $coreMaterials = $allMaterials->values();
        }

        $materiItems = $coreMaterials->map(function (Material $material) use ($progressByMaterialId) {
            $parsed = self::parseMaterialContent($material->content);
            $progress = $progressByMaterialId->get($material->id);
            $narrationText = $parsed['interactive_data']['narration_script'] ?? $parsed['narration_text'];
            $isYoutube = MediaUrl::isExternalUrl($material->video_path);

            return [
                'id' => $material->id,
                'sub_chapter_id' => $material->sub_chapter_id,
                'sub_chapter_title' => $material->subChapter?->title ?? 'Materi Utama',
                'title' => $material->title,
                'order_number' => (int) $material->order_number,
                'html_content' => $parsed['html_content'],
                'interactive_data' => $parsed['interactive_data'],
                'audio_url' => MediaUrl::resolve($material->audio_path),
                'narration_text' => $narrationText !== '' ? $narrationText : $material->title,
                'video_url' => $isYoutube ? MediaUrl::toYoutubeEmbed($material->video_path) : MediaUrl::resolve($material->video_path),
                'is_youtube' => $isYoutube,
                'is_completed' => (bool) ($progress?->is_completed ?? false),
            ];
        })->values()->all();

        $kuisItems = $allQuizzes->map(function ($quiz) use ($attemptsByQuizId) {
            /** @var Collection<int, QuizAttempt> $attempts */
            $attempts = $attemptsByQuizId->get($quiz->id, collect())->sortByDesc('attempt_number')->values();
            $latestAttempt = $attempts->first();
            $bestScore = $attempts->whereNotNull('score')->max('score');
            $isPassed = $attempts->contains(fn (QuizAttempt $a) => (bool) $a->is_passed);
            $attemptsUsed = $attempts->count();
            $maxAttempt = max(1, (int) $quiz->max_attempt);

            return [
                'id' => $quiz->id,
                'sub_chapter_id' => $quiz->sub_chapter_id,
                'sub_chapter_title' => $quiz->subChapter?->title ?? 'Evaluasi',
                'title' => $quiz->title,
                'passing_score' => (int) $quiz->passing_score,
                'max_attempt' => $maxAttempt,
                'questions_count' => $quiz->questions_count ?? $quiz->questions()->count(),
                'attempts_used' => $attemptsUsed,
                'can_retry' => $attemptsUsed < $maxAttempt,
                'best_score' => $bestScore !== null ? (int) $bestScore : null,
                'is_passed' => $isPassed,
                'is_unlocked' => true,
                'latest_attempt' => $latestAttempt ? [
                    'id' => $latestAttempt->id,
                    'score' => $latestAttempt->score !== null ? (int) $latestAttempt->score : null,
                    'is_passed' => (bool) $latestAttempt->is_passed,
                    'attempt_number' => (int) $latestAttempt->attempt_number,
                    'feedback' => $latestAttempt->feedback,
                    'created_at' => $latestAttempt->created_at?->toIso8601String(),
                ] : null,
            ];
        })->values()->all();

        $audioPlaylist = self::buildAudioPlaylist($chapter, $tujuanItems, $capaianItems, $materiItems);

        return [
            'stages' => [
                'tujuan' => $tujuanItems,
                'capaian' => $capaianItems,
                'materi' => $materiItems,
                'kuis' => $kuisItems,
            ],
            'audio_playlist' => $audioPlaylist,
        ];
    }

    private static function buildObjectives(Chapter $chapter, Collection $objectiveMaterials): array
    {
        if (is_array($chapter->learning_objectives) && count($chapter->learning_objectives) > 0) {
            return collect($chapter->learning_objectives)->values()->map(function ($item, int $index) {
                if (is_string($item)) {
                    return [
                        'number' => str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT),
                        'title' => 'Tujuan ' . ($index + 1),
                        'description' => $item,
                        'audio_url' => null,
                        'narration_text' => $item,
                    ];
                }

                $desc = (string) ($item['description'] ?? '');
                $title = (string) ($item['title'] ?? ('Tujuan ' . ($index + 1)));

                return [
                    'number' => (string) ($item['number'] ?? str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT)),
                    'title' => $title,
                    'description' => $desc,
                    'audio_url' => MediaUrl::resolve($item['audio_path'] ?? null),
                    'narration_text' => (string) ($item['narration_text'] ?? ($title . '. ' . $desc)),
                ];
            })->all();
        }

        if ($objectiveMaterials->isNotEmpty()) {
            $items = [];
            $counter = 1;
            foreach ($objectiveMaterials as $mat) {
                $parsed = self::parseMaterialContent($mat->content);
                $audioUrl = MediaUrl::resolve($mat->audio_path);
                $lines = self::extractListOrParagraphs($parsed['html_content']);
                if (empty($lines)) {
                    $lines = [$parsed['narration_text'] ?: $mat->title];
                }
                foreach ($lines as $line) {
                    $items[] = [
                        'number' => str_pad((string) $counter, 2, '0', STR_PAD_LEFT),
                        'title' => $mat->title,
                        'description' => $line,
                        'audio_url' => $audioUrl,
                        'narration_text' => $line,
                    ];
                    $counter++;
                }
            }
            return $items;
        }

        $fallbackLines = self::splitSentencesOrLines($chapter->description ?: ('Memahami pokok bahasan ' . $chapter->title . ' dan menerapkannya dalam latihan soal.'));
        return collect($fallbackLines)->values()->map(function (string $line, int $index) {
            return [
                'number' => str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT),
                'title' => 'Target Belajar ' . ($index + 1),
                'description' => $line,
                'audio_url' => null,
                'narration_text' => $line,
            ];
        })->all();
    }

    private static function buildOutcomes(Chapter $chapter, Collection $outcomeMaterials, Collection $quizzes): array
    {
        if (is_array($chapter->learning_outcomes) && count($chapter->learning_outcomes) > 0) {
            return collect($chapter->learning_outcomes)->values()->map(function ($item, int $index) {
                if (is_string($item)) {
                    return [
                        'number' => str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT),
                        'element' => 'Kurikulum Merdeka',
                        'title' => 'Capaian ' . ($index + 1),
                        'description' => $item,
                        'audio_url' => null,
                        'narration_text' => $item,
                    ];
                }

                $desc = (string) ($item['description'] ?? '');
                $title = (string) ($item['title'] ?? ('Capaian ' . ($index + 1)));

                return [
                    'number' => (string) ($item['number'] ?? str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT)),
                    'element' => (string) ($item['element'] ?? 'Kompetensi Utama'),
                    'title' => $title,
                    'description' => $desc,
                    'audio_url' => MediaUrl::resolve($item['audio_path'] ?? null),
                    'narration_text' => (string) ($item['narration_text'] ?? ($title . '. ' . $desc)),
                ];
            })->all();
        }

        if ($outcomeMaterials->isNotEmpty()) {
            $items = [];
            $counter = 1;
            foreach ($outcomeMaterials as $mat) {
                $parsed = self::parseMaterialContent($mat->content);
                $audioUrl = MediaUrl::resolve($mat->audio_path);
                $lines = self::extractListOrParagraphs($parsed['html_content']);
                if (empty($lines)) {
                    $lines = [$parsed['narration_text'] ?: $mat->title];
                }
                foreach ($lines as $line) {
                    $items[] = [
                        'number' => str_pad((string) $counter, 2, '0', STR_PAD_LEFT),
                        'element' => $mat->subChapter?->title ?? 'Capaian Pembelajaran',
                        'title' => $mat->title,
                        'description' => $line,
                        'audio_url' => $audioUrl,
                        'narration_text' => $line,
                    ];
                    $counter++;
                }
            }
            return $items;
        }

        $items = [];
        $counter = 1;
        foreach ($chapter->subChapters as $subChapter) {
            $items[] = [
                'number' => str_pad((string) $counter, 2, '0', STR_PAD_LEFT),
                'element' => 'Sub Materi ' . $counter,
                'title' => $subChapter->title,
                'description' => 'Siswa mampu membaca, menyimak audio, dan memahami materi pada topik ' . $subChapter->title . '.',
                'audio_url' => null,
                'narration_text' => 'Capaian ' . $counter . ': ' . $subChapter->title . '. Siswa mampu membaca dan memahami topik ini dengan baik.',
            ];
            $counter++;
        }

        if ($quizzes->isNotEmpty()) {
            $firstQuiz = $quizzes->first();
            $items[] = [
                'number' => str_pad((string) $counter, 2, '0', STR_PAD_LEFT),
                'element' => 'Evaluasi Kuis',
                'title' => 'Ketuntasan Nilai Minimal',
                'description' => 'Siswa mampu menyelesaikan kuis dengan skor minimal ' . $firstQuiz->passing_score . ' poin.',
                'audio_url' => null,
                'narration_text' => 'Evaluasi kuis: Siswa mampu mencapai skor minimal ' . $firstQuiz->passing_score . ' poin.',
            ];
        }

        return $items;
    }

    private static function buildAudioPlaylist(Chapter $chapter, array $tujuanItems, array $capaianItems, array $materiItems): array
    {
        $playlist = [];

        $firstAudioMaterial = collect($materiItems)->first(fn (array $m) => !empty($m['audio_url']));
        $introText = 'Selamat datang di modul ' . $chapter->title . '. ' . ($chapter->description ?? 'Mari kita pelajari bersama langkah demi langkah.');

        $playlist[] = [
            'id' => 'cover-' . $chapter->id,
            'stage' => 'home',
            'title' => 'Pengantar Modul: ' . $chapter->title,
            'audio_url' => $firstAudioMaterial['audio_url'] ?? null,
            'narration_text' => $introText,
        ];

        $tujuanSummary = collect($tujuanItems)
            ->map(fn (array $item, int $idx) => 'Tujuan ' . ($idx + 1) . ': ' . $item['description'])
            ->implode(' ');

        if ($tujuanSummary !== '') {
            $playlist[] = [
                'id' => 'tujuan-' . $chapter->id,
                'stage' => 'tujuan',
                'title' => 'Tujuan Pembelajaran',
                'audio_url' => $tujuanItems[0]['audio_url'] ?? null,
                'narration_text' => $tujuanSummary,
            ];
        }

        $capaianSummary = collect($capaianItems)
            ->map(fn (array $item, int $idx) => $item['title'] . ': ' . $item['description'])
            ->implode(' ');

        if ($capaianSummary !== '') {
            $playlist[] = [
                'id' => 'capaian-' . $chapter->id,
                'stage' => 'capaian',
                'title' => 'Capaian Pembelajaran',
                'audio_url' => $capaianItems[0]['audio_url'] ?? null,
                'narration_text' => $capaianSummary,
            ];
        }

        foreach ($materiItems as $materi) {
            $playlist[] = [
                'id' => 'materi-' . $materi['id'],
                'stage' => 'materi',
                'material_id' => $materi['id'],
                'title' => $materi['title'],
                'audio_url' => $materi['audio_url'],
                'narration_text' => $materi['narration_text'],
            ];
        }

        return $playlist;
    }

    private static function matchesTitle(?string $title, string $pattern): bool
    {
        if (empty($title)) {
            return false;
        }
        return preg_match('/' . $pattern . '/i', $title) === 1;
    }

    private static function extractListOrParagraphs(string $html): array
    {
        if ($html === '') {
            return [];
        }

        $items = [];
        if (preg_match_all('/<(?:li|p)[^>]*>(.*?)<\/(?:li|p)>/is', $html, $matches)) {
            foreach ($matches[1] as $raw) {
                $clean = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($raw), ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');
                if ($clean !== '') {
                    $items[] = $clean;
                }
            }
        }

        return $items;
    }

    private static function splitSentencesOrLines(string $text): array
    {
        $parts = preg_split('/(?<=[.!?])\s+|\r?\n+/u', trim($text)) ?: [];
        $clean = array_values(array_filter(array_map('trim', $parts), fn (string $v) => $v !== ''));
        return !empty($clean) ? $clean : [trim($text)];
    }
}

