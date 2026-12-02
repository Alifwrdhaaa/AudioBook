<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\AudiobookChapter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\View\View;

class ChapterController extends Controller
{
    public function index(): View
    {
        $chapters = AudiobookChapter::withCount(['lessons', 'quizQuestions'])
            ->orderBy('order_number')
            ->orderBy('id')
            ->get();

        return view('guru.chapters.index', compact('chapters'));
    }

    public function create(): View
    {
        $nextOrder = (AudiobookChapter::max('order_number') ?? 0) + 1;

        return view('guru.chapters.create', compact('nextOrder'));
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateChapter($request);
        $slug = $this->uniqueSlug($validated['title'], $validated['slug'] ?? null);

        $chapter = new AudiobookChapter([
            'slug' => $slug,
            'badge_text' => $validated['badge_text'] ?: 'BELAJAR SAMBIL BERMAIN',
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? null,
            'tagline' => $validated['tagline'] ?? null,
            'objectives' => $this->normalizeObjectives($request->input('objectives', [])),
            'learning_outcome' => $validated['learning_outcome'] ?? null,
            'closing_title' => $validated['closing_title'] ?? null,
            'closing_message' => $validated['closing_message'] ?? null,
            'order_number' => (int) ($validated['order_number'] ?? 1),
            'is_published' => $request->boolean('is_published'),
        ]);

        $this->handleUploads($request, $chapter);
        $chapter->save();

        return redirect()
            ->route('guru.chapters.index')
            ->with('success', 'Bab audiobook "' . $chapter->title . '" berhasil ditambahkan.');
    }

    public function edit(AudiobookChapter $chapter): View
    {
        return view('guru.chapters.edit', compact('chapter'));
    }

    public function update(Request $request, AudiobookChapter $chapter): RedirectResponse
    {
        $validated = $this->validateChapter($request);
        $slug = $this->uniqueSlug($validated['title'], $validated['slug'] ?? null, $chapter->id);

        $chapter->fill([
            'slug' => $slug,
            'badge_text' => $validated['badge_text'] ?: 'BELAJAR SAMBIL BERMAIN',
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? null,
            'tagline' => $validated['tagline'] ?? null,
            'objectives' => $this->normalizeObjectives($request->input('objectives', [])),
            'learning_outcome' => $validated['learning_outcome'] ?? null,
            'closing_title' => $validated['closing_title'] ?? null,
            'closing_message' => $validated['closing_message'] ?? null,
            'order_number' => (int) ($validated['order_number'] ?? 1),
            'is_published' => $request->boolean('is_published'),
        ]);

        $this->handleUploads($request, $chapter);
        $chapter->save();

        return redirect()
            ->route('guru.chapters.edit', $chapter)
            ->with('success', 'Perubahan bab berhasil disimpan.');
    }

    public function destroy(AudiobookChapter $chapter): RedirectResponse
    {
        $paths = array_filter([
            $chapter->cover_image_path,
            $chapter->opening_audio_path,
            $chapter->objectives_audio_path,
            $chapter->learning_outcome_audio_path,
            $chapter->closing_audio_path,
        ]);

        foreach ($chapter->lessons as $lesson) {
            if ($lesson->image_path) {
                $paths[] = $lesson->image_path;
            }
            if ($lesson->audio_path) {
                $paths[] = $lesson->audio_path;
            }
            if ($lesson->video_path && !Str::startsWith($lesson->video_path, ['http://', 'https://'])) {
                $paths[] = $lesson->video_path;
            }
        }

        foreach ($chapter->quizQuestions as $question) {
            if ($question->image_path) {
                $paths[] = $question->image_path;
            }
            if ($question->audio_path) {
                $paths[] = $question->audio_path;
            }
        }

        foreach (array_unique($paths) as $path) {
            Storage::disk('public')->delete($path);
        }

        $chapter->delete();

        return redirect()
            ->route('guru.chapters.index')
            ->with('success', 'Bab berhasil dihapus.');
    }

    private function validateChapter(Request $request): array
    {
        return $request->validate([
            'badge_text' => ['nullable', 'string', 'max:80'],
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'tagline' => ['nullable', 'string'],
            'learning_outcome' => ['nullable', 'string'],
            'closing_title' => ['nullable', 'string', 'max:255'],
            'closing_message' => ['nullable', 'string'],
            'order_number' => ['nullable', 'integer', 'min:1'],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'opening_audio' => ['nullable', 'file', 'mimes:mp3,wav,ogg,m4a,aac', 'max:20480'],
            'objectives_audio' => ['nullable', 'file', 'mimes:mp3,wav,ogg,m4a,aac', 'max:20480'],
            'learning_outcome_audio' => ['nullable', 'file', 'mimes:mp3,wav,ogg,m4a,aac', 'max:20480'],
            'closing_audio' => ['nullable', 'file', 'mimes:mp3,wav,ogg,m4a,aac', 'max:20480'],
        ]);
    }

    private function handleUploads(Request $request, AudiobookChapter $chapter): void
    {
        $fileMap = [
            'cover_image' => ['column' => 'cover_image_path', 'dir' => 'audiobook/covers', 'remove' => 'remove_cover_image'],
            'opening_audio' => ['column' => 'opening_audio_path', 'dir' => 'audiobook/audio', 'remove' => 'remove_opening_audio'],
            'objectives_audio' => ['column' => 'objectives_audio_path', 'dir' => 'audiobook/audio', 'remove' => 'remove_objectives_audio'],
            'learning_outcome_audio' => ['column' => 'learning_outcome_audio_path', 'dir' => 'audiobook/audio', 'remove' => 'remove_learning_outcome_audio'],
            'closing_audio' => ['column' => 'closing_audio_path', 'dir' => 'audiobook/audio', 'remove' => 'remove_closing_audio'],
        ];

        foreach ($fileMap as $input => $cfg) {
            $col = $cfg['column'];
            if ($request->boolean($cfg['remove']) && $chapter->{$col}) {
                Storage::disk('public')->delete($chapter->{$col});
                $chapter->{$col} = null;
            }
            if ($request->hasFile($input)) {
                if ($chapter->{$col}) {
                    Storage::disk('public')->delete($chapter->{$col});
                }
                $chapter->{$col} = $request->file($input)->store($cfg['dir'], 'public');
            }
        }
    }

    private function normalizeObjectives(array $rawItems): array
    {
        $colors = ['mint', 'blue', 'yellow', 'peach'];
        $clean = [];
        $idx = 1;

        foreach ($rawItems as $item) {
            $title = trim((string) ($item['title'] ?? ''));
            $description = trim((string) ($item['description'] ?? ''));
            if ($title === '' && $description === '') {
                continue;
            }
            $clean[] = [
                'number' => str_pad((string) $idx, 2, '0', STR_PAD_LEFT),
                'title' => $title !== '' ? $title : ('Tujuan ' . $idx),
                'description' => $description,
                'color' => in_array($item['color'] ?? '', $colors, true) ? $item['color'] : $colors[($idx - 1) % count($colors)],
            ];
            $idx++;
        }

        return $clean;
    }

    private function uniqueSlug(string $title, ?string $customSlug, ?int $ignoreId = null): string
    {
        $base = Str::slug($customSlug ?: $title);
        if ($base === '') {
            $base = 'bab-audiobook';
        }

        $candidate = $base;
        $counter = 2;

        while (
            AudiobookChapter::where('slug', $candidate)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $candidate = $base . '-' . $counter;
            $counter++;
        }

        return $candidate;
    }
}

