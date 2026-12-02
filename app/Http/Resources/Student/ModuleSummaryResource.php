<?php

namespace App\Http\Resources\Student;

use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Collection;

class ModuleSummaryResource extends JsonResource
{
    public function __construct(
        mixed $resource,
        private readonly ?Collection $completedMaterialIds = null,
        private readonly ?Collection $passedQuizIds = null
    ) {
        parent::__construct($resource);
    }

    public function toArray(Request $request): array
    {
        $materials = collect();
        $quizzes = collect();

        foreach ($this->subChapters as $subChapter) {
            foreach ($subChapter->materials as $material) {
                $materials->push($material);
            }
            foreach ($subChapter->quizzes as $quiz) {
                if ($quiz->is_published) {
                    $quizzes->push($quiz);
                }
            }
        }

        $materialsCount = $materials->count();
        $completedCount = $this->completedMaterialIds
            ? $materials->filter(fn ($m) => $this->completedMaterialIds->contains($m->id))->count()
            : 0;

        $quizzesCount = $quizzes->count();
        $passedCount = $this->passedQuizIds
            ? $quizzes->filter(fn ($q) => $this->passedQuizIds->contains($q->id))->count()
            : 0;

        $totalUnits = $materialsCount + $quizzesCount;
        $doneUnits = $completedCount + $passedCount;
        $progressPercent = $totalUnits > 0 ? (int) round(($doneUnits / $totalUnits) * 100) : 0;

        return [
            'id' => $this->id,
            'slug' => $this->route_slug,
            'title' => $this->title,
            'description' => $this->description,
            'order_number' => (int) $this->order_number,
            'thumbnail_url' => MediaUrl::resolve($this->thumbnail),
            'subject' => [
                'id' => $this->subject?->id,
                'name' => $this->subject?->name ?? 'Bahasa Indonesia',
                'teacher_name' => $this->subject?->teacher?->name ?? 'Guru Pengampu',
            ],
            'sub_chapters_count' => $this->subChapters->count(),
            'materials_count' => $materialsCount,
            'completed_materials_count' => $completedCount,
            'quizzes_count' => $quizzesCount,
            'passed_quizzes_count' => $passedCount,
            'progress_percent' => $progressPercent,
            'has_audio' => $materials->contains(fn ($m) => !empty($m->audio_path)),
            'first_quiz_id' => $quizzes->first()?->id,
        ];
    }
}

