<?php

namespace App\Http\Resources\Student;

use App\Support\MediaUrl;
use App\Support\ModuleStageMapper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Collection;

class ModuleDetailResource extends JsonResource
{
    public function __construct(
        mixed $resource,
        private readonly Collection $progressByMaterialId,
        private readonly Collection $attemptsByQuizId
    ) {
        parent::__construct($resource);
    }

    public function toArray(Request $request): array
    {
        $mapped = ModuleStageMapper::buildStages(
            $this->resource,
            $this->progressByMaterialId,
            $this->attemptsByQuizId
        );

        $materials = collect($mapped['stages']['materi']);
        $quizzes = collect($mapped['stages']['kuis']);
        $totalUnits = $materials->count() + $quizzes->count();
        $doneUnits = $materials->where('is_completed', true)->count() + $quizzes->where('is_passed', true)->count();

        return [
            'id' => $this->id,
            'slug' => $this->route_slug,
            'title' => $this->title,
            'description' => $this->description,
            'order_number' => (int) $this->order_number,
            'thumbnail_url' => MediaUrl::resolve($this->thumbnail),
            'progress_percent' => $totalUnits > 0 ? (int) round(($doneUnits / $totalUnits) * 100) : 0,
            'subject' => [
                'id' => $this->subject?->id,
                'name' => $this->subject?->name ?? 'Bahasa Indonesia',
                'teacher_name' => $this->subject?->teacher?->name ?? 'Guru Pengampu',
            ],
            'stages' => $mapped['stages'],
            'audio_playlist' => $mapped['audio_playlist'],
        ];
    }
}

