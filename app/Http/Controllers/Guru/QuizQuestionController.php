<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\AudiobookChapter;
use App\Models\AudiobookQuizOption;
use App\Models\AudiobookQuizQuestion;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\View\View;

class QuizQuestionController extends Controller
{
    public function index(AudiobookChapter $chapter): View
    {
        $questions = $chapter->quizQuestions()->with('options')->get();

        return view('guru.questions.index', compact('chapter', 'questions'));
    }

    public function create(AudiobookChapter $chapter): View
    {
        $nextOrder = ($chapter->quizQuestions()->max('order_number') ?? 0) + 1;

        return view('guru.questions.create', compact('chapter', 'nextOrder'));
    }

    public function store(Request $request, AudiobookChapter $chapter): RedirectResponse
    {
        $validated = $this->validateQuestion($request);

        $question = new AudiobookQuizQuestion([
            'chapter_id' => $chapter->id,
            'question_text' => $validated['question_text'],
            'explanation' => $validated['explanation'] ?? null,
            'order_number' => (int) ($validated['order_number'] ?? 1),
        ]);

        $this->handleUploads($request, $question);
        $question->save();

        $this->syncOptions($question, $validated['options'], (int) $validated['correct_option']);

        return redirect()
            ->route('guru.chapters.questions.index', $chapter)
            ->with('success', 'Soal kuis berhasil ditambahkan.');
    }

    public function edit(AudiobookChapter $chapter, AudiobookQuizQuestion $question): View
    {
        abort_if($question->chapter_id !== $chapter->id, 404);
        $question->load('options');

        return view('guru.questions.edit', compact('chapter', 'question'));
    }

    public function update(Request $request, AudiobookChapter $chapter, AudiobookQuizQuestion $question): RedirectResponse
    {
        abort_if($question->chapter_id !== $chapter->id, 404);

        $validated = $this->validateQuestion($request);

        $question->fill([
            'question_text' => $validated['question_text'],
            'explanation' => $validated['explanation'] ?? null,
            'order_number' => (int) ($validated['order_number'] ?? 1),
        ]);

        $this->handleUploads($request, $question);
        $question->save();

        $this->syncOptions($question, $validated['options'], (int) $validated['correct_option']);

        return redirect()
            ->route('guru.chapters.questions.index', $chapter)
            ->with('success', 'Soal kuis berhasil diperbarui.');
    }

    public function destroy(AudiobookChapter $chapter, AudiobookQuizQuestion $question): RedirectResponse
    {
        abort_if($question->chapter_id !== $chapter->id, 404);

        if ($question->image_path) {
            Storage::disk('public')->delete($question->image_path);
        }
        if ($question->audio_path) {
            Storage::disk('public')->delete($question->audio_path);
        }

        $question->delete();

        return redirect()
            ->route('guru.chapters.questions.index', $chapter)
            ->with('success', 'Soal kuis berhasil dihapus.');
    }

    private function validateQuestion(Request $request): array
    {
        return $request->validate([
            'question_text' => ['required', 'string'],
            'explanation' => ['nullable', 'string'],
            'order_number' => ['nullable', 'integer', 'min:1'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'audio' => ['nullable', 'file', 'mimes:mp3,wav,ogg,m4a,aac', 'max:20480'],
            'options' => ['required', 'array', 'min:2', 'max:4'],
            'options.*.option_text' => ['required', 'string', 'max:255'],
            'options.*.color_key' => ['nullable', 'in:coral,blue,green,amber'],
            'correct_option' => ['required', 'integer', 'min:0'],
        ]);
    }

    private function handleUploads(Request $request, AudiobookQuizQuestion $question): void
    {
        if ($request->boolean('remove_image') && $question->image_path) {
            Storage::disk('public')->delete($question->image_path);
            $question->image_path = null;
        }
        if ($request->hasFile('image')) {
            if ($question->image_path) {
                Storage::disk('public')->delete($question->image_path);
            }
            $question->image_path = $request->file('image')->store('audiobook/quiz-images', 'public');
        }

        if ($request->boolean('remove_audio') && $question->audio_path) {
            Storage::disk('public')->delete($question->audio_path);
            $question->audio_path = null;
        }
        if ($request->hasFile('audio')) {
            if ($question->audio_path) {
                Storage::disk('public')->delete($question->audio_path);
            }
            $question->audio_path = $request->file('audio')->store('audiobook/quiz-audio', 'public');
        }
    }

    private function syncOptions(AudiobookQuizQuestion $question, array $options, int $correctIndex): void
    {
        $question->options()->delete();

        foreach (array_values($options) as $idx => $opt) {
            AudiobookQuizOption::create([
                'question_id' => $question->id,
                'option_text' => $opt['option_text'],
                'color_key' => $opt['color_key'] ?? ($idx === 0 ? 'coral' : 'blue'),
                'is_correct' => $idx === $correctIndex,
                'order_number' => $idx + 1,
            ]);
        }
    }
}

