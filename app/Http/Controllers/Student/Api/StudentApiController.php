<?php

namespace App\Http\Controllers\Student\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\Student\ModuleDetailResource;
use App\Http\Resources\Student\ModuleSummaryResource;
use App\Http\Resources\Student\QuizDetailResource;
use App\Http\Resources\Student\StudentProfileResource;
use App\Models\Chapter;
use App\Models\Material;
use App\Models\Progress;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\QuizAttemptAnswer;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentApiController extends Controller
{
    private function currentStudent(Request $request): Student
    {
        $student = Student::with(['schoolClass', 'badges'])
            ->find($request->session()->get('student_id'));

        if (!$student) {
            abort(401, 'Sesi siswa tidak ditemukan.');
        }

        return $student;
    }

    private function resolveChapter(Student $student, string $slugOrId): Chapter
    {
        $chapter = Chapter::where('slug', $slugOrId)->first();

        if (!$chapter && preg_match('/^(\d+)(?:-|$)/', $slugOrId, $matches)) {
            $chapter = Chapter::find((int) $matches[1]);
        }

        if (!$chapter || !$chapter->is_published) {
            abort(404, 'Modul belajar tidak ditemukan.');
        }

        $chapter->load([
            'subject.teacher',
            'subChapters' => fn ($q) => $q->orderBy('order_number'),
            'subChapters.materials' => fn ($q) => $q->orderBy('order_number'),
            'subChapters.quizzes' => fn ($q) => $q->where('is_published', true)->withCount('questions')->orderBy('id'),
        ]);

        if ($chapter->subject?->school_class_id !== $student->class_id) {
            abort(403, 'Modul ini bukan untuk kelasmu.');
        }

        return $chapter;
    }

    public function bootstrap(Request $request): JsonResponse
    {
        $student = $this->currentStudent($request);

        $days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        $dayMap = [
            'Monday' => 'Senin',
            'Tuesday' => 'Selasa',
            'Wednesday' => 'Rabu',
            'Thursday' => 'Kamis',
            'Friday' => 'Jumat',
            'Saturday' => 'Sabtu',
            'Sunday' => 'Senin',
        ];
        $activeDay = $request->query('day', $dayMap[date('l')] ?? 'Senin');
        if (!in_array($activeDay, $days, true)) {
            $activeDay = 'Senin';
        }

        $schedules = Schedule::where('school_class_id', $student->class_id)
            ->where('day_of_week', $activeDay)
            ->with('subject.teacher')
            ->orderBy('start_time')
            ->get()
            ->map(fn (Schedule $schedule) => [
                'id' => $schedule->id,
                'day_of_week' => $schedule->day_of_week,
                'start_time' => $schedule->start_time ? substr((string) $schedule->start_time, 0, 5) : null,
                'end_time' => $schedule->end_time ? substr((string) $schedule->end_time, 0, 5) : null,
                'subject' => [
                    'id' => $schedule->subject?->id,
                    'name' => $schedule->subject?->name,
                    'teacher_name' => $schedule->subject?->teacher?->name,
                ],
            ])
            ->values();

        $subjects = Subject::where('school_class_id', $student->class_id)
            ->with('teacher')
            ->orderBy('name')
            ->get()
            ->map(fn (Subject $subject) => [
                'id' => $subject->id,
                'name' => $subject->name,
                'teacher_name' => $subject->teacher?->name,
            ])
            ->values();

        $modules = $this->loadModulesForStudent($student);

        return response()->json([
            'student' => (new StudentProfileResource($student))->resolve($request),
            'active_day' => $activeDay,
            'days' => $days,
            'schedules' => $schedules,
            'subjects' => $subjects,
            'modules' => $modules,
        ]);
    }

    public function modules(Request $request): JsonResponse
    {
        $student = $this->currentStudent($request);
        $subjectId = $request->query('subject_id');

        $modules = $this->loadModulesForStudent($student, $subjectId ? (int) $subjectId : null);

        return response()->json([
            'modules' => $modules,
        ]);
    }

    private function loadModulesForStudent(Student $student, ?int $subjectId = null): array
    {
        $chaptersQuery = Chapter::where('is_published', true)
            ->whereHas('subject', function ($q) use ($student, $subjectId) {
                $q->where('school_class_id', $student->class_id);
                if ($subjectId) {
                    $q->where('id', $subjectId);
                }
            })
            ->with([
                'subject.teacher',
                'subChapters' => fn ($q) => $q->orderBy('order_number'),
                'subChapters.materials' => fn ($q) => $q->orderBy('order_number'),
                'subChapters.quizzes' => fn ($q) => $q->where('is_published', true)->orderBy('id'),
            ])
            ->orderBy('order_number')
            ->orderBy('id');

        $chapters = $chaptersQuery->get();

        $completedMaterialIds = Progress::where('student_id', $student->id)
            ->where('is_completed', true)
            ->pluck('material_id');

        $passedQuizIds = QuizAttempt::where('student_id', $student->id)
            ->where('is_passed', true)
            ->pluck('quiz_id')
            ->unique();

        return $chapters
            ->map(fn (Chapter $chapter) => (new ModuleSummaryResource($chapter, $completedMaterialIds, $passedQuizIds))->resolve())
            ->values()
            ->all();
    }

    public function showModule(Request $request, string $slugOrId): JsonResponse
    {
        $student = $this->currentStudent($request);
        $chapter = $this->resolveChapter($student, $slugOrId);

        $progressByMaterialId = Progress::where('student_id', $student->id)
            ->where('chapter_id', $chapter->id)
            ->get()
            ->keyBy('material_id');

        $quizIds = $chapter->subChapters
            ->flatMap(fn ($sc) => $sc->quizzes->pluck('id'))
            ->values();

        $attemptsByQuizId = QuizAttempt::where('student_id', $student->id)
            ->whereIn('quiz_id', $quizIds)
            ->get()
            ->groupBy('quiz_id');

        return response()->json([
            'module' => (new ModuleDetailResource($chapter, $progressByMaterialId, $attemptsByQuizId))->resolve($request),
        ]);
    }

    public function completeMaterial(Request $request, Material $material): JsonResponse
    {
        $student = $this->currentStudent($request);
        $material->load('subChapter.chapter.subject');

        if ($material->subChapter?->chapter?->subject?->school_class_id !== $student->class_id) {
            abort(403, 'Akses ditolak untuk materi ini.');
        }

        $chapterId = $material->subChapter->chapter_id;

        $progress = Progress::firstOrCreate([
            'student_id' => $student->id,
            'chapter_id' => $chapterId,
            'material_id' => $material->id,
        ]);

        $xpAwarded = 0;
        if (!$progress->is_completed) {
            $progress->update([
                'is_completed' => true,
                'progress_percentage' => 100,
                'completed_at' => now(),
            ]);

            $student->xp = (int) $student->xp + 10;
            $student->level = intdiv($student->xp, 100) + 1;
            $student->streak = max(1, (int) $student->streak);
            $student->save();
            $xpAwarded = 10;
        }

        $student->load(['schoolClass', 'badges']);

        return response()->json([
            'completed' => true,
            'xp_awarded' => $xpAwarded,
            'student' => (new StudentProfileResource($student))->resolve($request),
        ]);
    }

    public function showQuiz(Request $request, Quiz $quiz): JsonResponse
    {
        $student = $this->currentStudent($request);
        $quiz->load(['subChapter.chapter.subject', 'questions.options']);

        if (!$quiz->is_published || $quiz->subChapter?->chapter?->subject?->school_class_id !== $student->class_id) {
            abort(403, 'Kuis tidak tersedia untuk kelasmu.');
        }

        $attempts = QuizAttempt::where('quiz_id', $quiz->id)
            ->where('student_id', $student->id)
            ->get();

        return response()->json([
            'quiz' => (new QuizDetailResource($quiz, $attempts))->resolve($request),
        ]);
    }

    public function checkAnswer(Request $request, Quiz $quiz): JsonResponse
    {
        $student = $this->currentStudent($request);
        $quiz->load('subChapter.chapter.subject');

        if ($quiz->subChapter?->chapter?->subject?->school_class_id !== $student->class_id) {
            abort(403);
        }

        $validated = $request->validate([
            'question_id' => 'required|integer',
            'option_id' => 'nullable|integer',
            'answer_text' => 'nullable|string',
        ]);

        $question = $quiz->questions()->with('options')->findOrFail($validated['question_id']);

        if ($question->question_type === 'essay') {
            return response()->json([
                'is_correct' => null,
                'correct_option_id' => null,
                'correct_text' => null,
                'explanation' => $question->explanation ?: 'Jawaban esaimu akan diperiksa langsung oleh Guru.',
            ]);
        }

        $correctOption = $question->options->firstWhere('is_correct', true);
        $isCorrect = $correctOption !== null
            && isset($validated['option_id'])
            && (int) $validated['option_id'] === (int) $correctOption->id;

        $fallbackExplanation = $isCorrect
            ? 'Tepat sekali. Pilihanmu sesuai dengan materi pada modul ini.'
            : 'Belum tepat. Jawaban yang benar adalah "' . ($correctOption?->option_text ?? '-') . '".';

        return response()->json([
            'is_correct' => $isCorrect,
            'correct_option_id' => $correctOption?->id,
            'correct_text' => $correctOption?->option_text,
            'explanation' => $question->explanation ?: $fallbackExplanation,
        ]);
    }

    public function submitQuiz(Request $request, Quiz $quiz): JsonResponse
    {
        $student = $this->currentStudent($request);
        $quiz->load(['subChapter.chapter.subject', 'questions.options']);

        if (!$quiz->is_published || $quiz->subChapter?->chapter?->subject?->school_class_id !== $student->class_id) {
            abort(403, 'Kuis tidak tersedia untuk kelasmu.');
        }

        $attemptsUsed = QuizAttempt::where('quiz_id', $quiz->id)
            ->where('student_id', $student->id)
            ->count();

        $maxAttempt = max(1, (int) $quiz->max_attempt);
        if ($attemptsUsed >= $maxAttempt) {
            return response()->json([
                'message' => 'Batas percobaan kuis ini sudah tercapai (' . $maxAttempt . ' kali).',
            ], 422);
        }

        $validated = $request->validate([
            'answers' => 'required|array',
            'answers.*.question_id' => 'required|integer',
            'answers.*.option_id' => 'nullable|integer',
            'answers.*.answer_text' => 'nullable|string',
        ]);

        $submittedByQuestion = collect($validated['answers'])->keyBy('question_id');
        $questions = $quiz->questions;
        $totalQuestions = $questions->count();
        $correctCount = 0;
        $hasEssay = false;
        $answersRows = [];
        $reviewItems = [];
        $now = now();

        foreach ($questions as $question) {
            $entry = $submittedByQuestion->get($question->id, []);
            $optionId = isset($entry['option_id']) ? (int) $entry['option_id'] : null;
            $rawText = isset($entry['answer_text']) ? trim((string) $entry['answer_text']) : null;

            if ($question->question_type === 'essay') {
                $hasEssay = true;
                $answersRows[] = [
                    'quiz_question_id' => $question->id,
                    'answer_text' => $rawText,
                    'is_correct' => null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
                $reviewItems[] = [
                    'question_id' => $question->id,
                    'question' => $question->question,
                    'question_type' => 'essay',
                    'selected_option_id' => null,
                    'selected_text' => $rawText,
                    'correct_option_id' => null,
                    'correct_text' => null,
                    'is_correct' => null,
                    'explanation' => $question->explanation ?: 'Menunggu penilaian dari Guru.',
                    'teacher_note' => null,
                ];
            } else {
                $correctOption = $question->options->firstWhere('is_correct', true);
                $selectedOption = $optionId ? $question->options->firstWhere('id', $optionId) : null;
                $isCorrect = $correctOption !== null && $selectedOption !== null && $selectedOption->id === $correctOption->id;

                if ($isCorrect) {
                    $correctCount++;
                }

                $answersRows[] = [
                    'quiz_question_id' => $question->id,
                    'answer_text' => $selectedOption ? (string) $selectedOption->id : null,
                    'is_correct' => $isCorrect,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];

                $reviewItems[] = [
                    'question_id' => $question->id,
                    'question' => $question->question,
                    'question_type' => $question->question_type,
                    'selected_option_id' => $selectedOption?->id,
                    'selected_text' => $selectedOption?->option_text,
                    'correct_option_id' => $correctOption?->id,
                    'correct_text' => $correctOption?->option_text,
                    'is_correct' => $isCorrect,
                    'explanation' => $question->explanation ?: ($isCorrect
                        ? 'Jawabanmu benar.'
                        : 'Jawaban yang benar adalah "' . ($correctOption?->option_text ?? '-') . '".'),
                    'teacher_note' => null,
                ];
            }
        }

        if (!$hasEssay) {
            $score = $totalQuestions > 0 ? (int) round(($correctCount / $totalQuestions) * 100) : 0;
            $isPassed = $score >= (int) $quiz->passing_score;
        } else {
            $score = null;
            $isPassed = false;
        }

        $alreadyPassedBefore = QuizAttempt::where('quiz_id', $quiz->id)
            ->where('student_id', $student->id)
            ->where('is_passed', true)
            ->exists();

        $attempt = QuizAttempt::create([
            'quiz_id' => $quiz->id,
            'student_id' => $student->id,
            'score' => $score,
            'is_passed' => $isPassed,
            'attempt_number' => $attemptsUsed + 1,
        ]);

        if (!empty($answersRows)) {
            foreach ($answersRows as &$row) {
                $row['quiz_attempt_id'] = $attempt->id;
            }
            unset($row);
            QuizAttemptAnswer::insert($answersRows);
        }

        $xpAwarded = 0;
        if (!$hasEssay) {
            if ($isPassed && !$alreadyPassedBefore) {
                $xpAwarded = 50;
            } elseif (!$alreadyPassedBefore) {
                $xpAwarded = 10;
            }

            if ($xpAwarded > 0) {
                $student->xp = (int) $student->xp + $xpAwarded;
                $student->level = intdiv($student->xp, 100) + 1;
            }
            $student->streak = max(1, (int) $student->streak);
            $student->save();
        }

        $student->load(['schoolClass', 'badges']);

        return response()->json([
            'attempt' => [
                'id' => $attempt->id,
                'attempt_number' => (int) $attempt->attempt_number,
                'score' => $score,
                'is_passed' => $isPassed,
                'correct_count' => $correctCount,
                'total_questions' => $totalQuestions,
                'has_essay' => $hasEssay,
                'passing_score' => (int) $quiz->passing_score,
                'attempts_used' => $attemptsUsed + 1,
                'max_attempt' => $maxAttempt,
                'can_retry' => ($attemptsUsed + 1) < $maxAttempt,
            ],
            'xp_awarded' => $xpAwarded,
            'review_items' => $reviewItems,
            'student' => (new StudentProfileResource($student))->resolve($request),
        ]);
    }

    public function leaderboard(Request $request): JsonResponse
    {
        $student = $this->currentStudent($request);

        $ranked = Student::where('class_id', $student->class_id)
            ->orderByDesc('xp')
            ->orderByDesc('streak')
            ->orderBy('name')
            ->get()
            ->values()
            ->map(function (Student $row, int $index) use ($student) {
                return [
                    'id' => $row->id,
                    'rank' => $index + 1,
                    'name' => $row->name,
                    'student_code' => $row->student_code,
                    'attendance_number' => $row->attendance_number,
                    'xp' => (int) ($row->xp ?? 0),
                    'level' => (int) ($row->level ?? 1),
                    'streak' => (int) ($row->streak ?? 0),
                    'is_current_user' => $row->id === $student->id,
                ];
            });

        return response()->json([
            'class_name' => $student->schoolClass?->name ?? 'Kelasmu',
            'students' => $ranked,
        ]);
    }
}

