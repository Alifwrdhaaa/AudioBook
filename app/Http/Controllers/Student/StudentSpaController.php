<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Http\Resources\Student\StudentProfileResource;
use App\Models\Chapter;
use App\Models\Material;
use App\Models\Quiz;
use App\Models\Student;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\View\View;

class StudentSpaController extends Controller
{
    private function resolveStudent(Request $request): Student
    {
        $student = Student::with(['schoolClass', 'badges'])->find($request->session()->get('student_id'));
        if (!$student) {
            abort(401);
        }

        return $student;
    }

    private function renderSpa(Request $request, Student $student, array $routeContext): View
    {
        $initialData = [
            'student' => (new StudentProfileResource($student))->resolve($request),
            'routeContext' => $routeContext,
            'csrfToken' => csrf_token(),
            'logoutUrl' => route('student.logout'),
        ];

        return view('student.app', compact('initialData', 'student'));
    }

    public function dashboard(Request $request): View
    {
        $student = $this->resolveStudent($request);

        return $this->renderSpa($request, $student, [
            'page' => 'dashboard',
            'day' => $request->query('day'),
        ]);
    }

    public function leaderboard(Request $request): View
    {
        $student = $this->resolveStudent($request);

        return $this->renderSpa($request, $student, [
            'page' => 'leaderboard',
        ]);
    }

    public function showSubject(Request $request, Subject $subject): View
    {
        $student = $this->resolveStudent($request);
        if ($subject->school_class_id !== $student->class_id) {
            abort(403);
        }

        $firstChapter = $subject->chapters()
            ->where('is_published', true)
            ->orderBy('order_number')
            ->first();

        return $this->renderSpa($request, $student, [
            'page' => $firstChapter ? 'module' : 'dashboard',
            'subjectId' => $subject->id,
            'moduleSlug' => $firstChapter?->route_slug,
            'stage' => 'home',
        ]);
    }

    public function showModule(Request $request, string $slugOrId): View
    {
        $student = $this->resolveStudent($request);

        $chapter = Chapter::where('slug', $slugOrId)->first();
        if (!$chapter && preg_match('/^(\d+)(?:-|$)/', $slugOrId, $matches)) {
            $chapter = Chapter::find((int) $matches[1]);
        }

        if (!$chapter || !$chapter->is_published || $chapter->subject?->school_class_id !== $student->class_id) {
            abort(404);
        }

        return $this->renderSpa($request, $student, [
            'page' => 'module',
            'moduleSlug' => $chapter->route_slug,
            'stage' => $request->query('stage', 'home'),
        ]);
    }

    public function showMaterial(Request $request, Material $material): View
    {
        $student = $this->resolveStudent($request);
        $chapter = $material->subChapter?->chapter;

        if (!$chapter || $chapter->subject?->school_class_id !== $student->class_id) {
            abort(403);
        }

        return $this->renderSpa($request, $student, [
            'page' => 'module',
            'moduleSlug' => $chapter->route_slug,
            'stage' => 'materi',
            'materialId' => $material->id,
        ]);
    }

    public function showQuiz(Request $request, Quiz $quiz): View
    {
        $student = $this->resolveStudent($request);
        $chapter = $quiz->subChapter?->chapter;

        if (!$chapter || $chapter->subject?->school_class_id !== $student->class_id) {
            abort(403);
        }

        return $this->renderSpa($request, $student, [
            'page' => 'module',
            'moduleSlug' => $chapter->route_slug,
            'stage' => 'kuis',
            'quizId' => $quiz->id,
        ]);
    }
}

