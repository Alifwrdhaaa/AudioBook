<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\AudiobookChapter;
use App\Models\AudiobookLesson;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\View\View;

class LessonController extends Controller
{
    public function index(AudiobookChapter $chapter): View
    {
        $lessons = $chapter->lessons()->get();

        return view('guru.lessons.index', compact('chapter', 'lessons'));
    }

    public function create(AudiobookChapter $chapter): View
    {
        $nextOrder = ($chapter->lessons()->max('order_number') ?? 0) + 1;

        return view('guru.lessons.create', compact('chapter', 'nextOrder'));
    }

    public function store(Request $request, AudiobookChapter $chapter): RedirectResponse
    {
        $validated = $this->validateLesson($request);

        $lesson = new AudiobookLesson([
            'chapter_id' => $chapter->id,
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? null,
            'content_html' => $validated['content_html'] ?? null,
            'highlight_title' => $validated['highlight_title'] ?? null,
            'highlight_body' => $validated['highlight_body'] ?? null,
            'interactive_cards' => $this->normalizeCards($request->input('cards', [])),
            'image_caption' => $validated['image_caption'] ?? null,
            'order_number' => (int) ($validated['order_number'] ?? 1),
        ]);

        $this->handleMedia($request, $lesson);
        $lesson->save();

        return redirect()
            ->route('guru.chapters.lessons.index', $chapter)
            ->with('success', 'Sub-bab materi "' . $lesson->title . '" berhasil ditambahkan.');
    }

    public function edit(AudiobookChapter $chapter, AudiobookLesson $lesson): View
    {
        abort_if($lesson->chapter_id !== $chapter->id, 404);

        return view('guru.lessons.edit', compact('chapter', 'lesson'));
    }

    public function update(Request $request, AudiobookChapter $chapter, AudiobookLesson $lesson): RedirectResponse
    {
        abort_if($lesson->chapter_id !== $chapter->id, 404);

        $validated = $this->validateLesson($request);

        $lesson->fill([
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? null,
            'content_html' => $validated['content_html'] ?? null,
            'highlight_title' => $validated['highlight_title'] ?? null,
            'highlight_body' => $validated['highlight_body'] ?? null,
            'interactive_cards' => $this->normalizeCards($request->input('cards', [])),
            'image_caption' => $validated['image_caption'] ?? null,
            'order_number' => (int) ($validated['order_number'] ?? 1),
        ]);

        $this->handleMedia($request, $lesson);
        $lesson->save();

        return redirect()
            ->route('guru.chapters.lessons.index', $chapter)
            ->with('success', 'Materi "' . $lesson->title . '" berhasil diperbarui.');
    }

    public function destroy(AudiobookChapter $chapter, AudiobookLesson $lesson): RedirectResponse
    {
        abort_if($lesson->chapter_id !== $chapter->id, 404);

        if ($lesson->image_path) {
            Storage::disk('public')->delete($lesson->image_path);
        }
        if ($lesson->audio_path) {
            Storage::disk('public')->delete($lesson->audio_path);
        }
        if ($lesson->video_path && !Str::startsWith($lesson->video_path, ['http://', 'https://'])) {
            Storage::disk('public')->delete($lesson->video_path);
        }

        $lesson->delete();

        return redirect()
            ->route('guru.chapters.lessons.index', $chapter)
            ->with('success', 'Sub-bab materi berhasil dihapus.');
    }

    private function validateLesson(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'order_number' => ['nullable', 'integer', 'min:1'],
            'content_html' => ['nullable', 'string'],
            'highlight_title' => ['nullable', 'string', 'max:120'],
            'highlight_body' => ['nullable', 'string'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'image_caption' => ['nullable', 'string', 'max:255'],
            'video_source' => ['nullable', 'in:upload,url'],
            'video_file' => ['nullable', 'file', 'mimes:mp4,mov,webm', 'max:30720'],
            'video_url' => ['nullable', 'url', 'max:500'],
            'audio' => ['nullable', 'file', 'mimes:mp3,wav,ogg,m4a,aac', 'max:20480'],
        ]);
    }

    private function handleMedia(Request $request, AudiobookLesson $lesson): void
    {
        if ($request->boolean('remove_image') && $lesson->image_path) {
            Storage::disk('public')->delete($lesson->image_path);
            $lesson->image_path = null;
        }
        if ($request->hasFile('image')) {
            if ($lesson->image_path) {
                Storage::disk('public')->delete($lesson->image_path);
            }
            $lesson->image_path = $request->file('image')->store('audiobook/images', 'public');
        }

        if ($request->boolean('remove_audio') && $lesson->audio_path) {
            Storage::disk('public')->delete($lesson->audio_path);
            $lesson->audio_path = null;
        }
        if ($request->hasFile('audio')) {
            if ($lesson->audio_path) {
                Storage::disk('public')->delete($lesson->audio_path);
            }
            $lesson->audio_path = $request->file('audio')->store('audiobook/audio', 'public');
        }

        if ($request->boolean('remove_video') && $lesson->video_path) {
            if (!Str::startsWith($lesson->video_path, ['http://', 'https://'])) {
                Storage::disk('public')->delete($lesson->video_path);
            }
            $lesson->video_path = null;
        }

        if ($request->hasFile('video_file')) {
            if ($lesson->video_path && !Str::startsWith($lesson->video_path, ['http://', 'https://'])) {
                Storage::disk('public')->delete($lesson->video_path);
            }
            $lesson->video_path = $request->file('video_file')->store('audiobook/videos', 'public');
        } elseif ($request->input('video_source') === 'url' && $request->filled('video_url')) {
            if ($lesson->video_path && !Str::startsWith($lesson->video_path, ['http://', 'https://'])) {
                Storage::disk('public')->delete($lesson->video_path);
            }
            $lesson->video_path = $request->input('video_url');
        }
    }

    private function normalizeCards(array $rawCards): array
    {
        $clean = [];
        $allowedColors = ['mint', 'blue', 'yellow', 'peach'];

        foreach ($rawCards as $card) {
            $front = trim((string) ($card['front'] ?? ''));
            $back = trim((string) ($card['back'] ?? ''));
            if ($front === '' && $back === '') {
                continue;
            }
            $clean[] = [
                'type' => ($card['type'] ?? 'flip') === 'comparison' ? 'comparison' : 'flip',
                'badge' => trim((string) ($card['badge'] ?? 'KARTU')),
                'color' => in_array($card['color'] ?? '', $allowedColors, true) ? $card['color'] : 'mint',
                'front' => $front,
                'back' => $back,
            ];
        }

        return $clean;
    }
}

