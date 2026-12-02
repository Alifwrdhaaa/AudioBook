<?php

namespace App\Http\Resources\Student;

use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StudentProfileResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $parts = preg_split('/\s+/', trim((string) $this->name)) ?: [$this->name];

        return [
            'id' => $this->id,
            'student_code' => $this->student_code,
            'name' => $this->name,
            'first_name' => $parts[0] ?? $this->name,
            'attendance_number' => $this->attendance_number,
            'xp' => (int) ($this->xp ?? 0),
            'level' => (int) ($this->level ?? 1),
            'streak' => (int) ($this->streak ?? 0),
            'avatar_url' => MediaUrl::resolve($this->avatar),
            'school_class' => $this->whenLoaded('schoolClass', function () {
                return [
                    'id' => $this->schoolClass->id,
                    'name' => $this->schoolClass->name,
                ];
            }),
            'badges' => $this->whenLoaded('badges', function () {
                return $this->badges->map(fn ($badge) => [
                    'id' => $badge->id,
                    'name' => $badge->name,
                    'description' => $badge->description,
                    'icon' => $badge->icon,
                ])->values();
            }, []),
        ];
    }
}

