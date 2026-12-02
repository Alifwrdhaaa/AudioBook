<?php

namespace App\Http\Middleware;

use App\Models\Student;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Symfony\Component\HttpFoundation\Response;

class StudentMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->session()->has('student_id')) {
            if ($request->hasCookie('remember_student_id')) {
                $studentId = $request->cookie('remember_student_id');
                $student = Student::find($studentId);
                if ($student) {
                    $request->session()->put('student_id', $student->id);
                } else {
                    Cookie::queue(Cookie::forget('remember_student_id'));
                    return $this->unauthenticatedResponse($request);
                }
            } else {
                return $this->unauthenticatedResponse($request);
            }
        }

        $student = Student::find($request->session()->get('student_id'));
        if (!$student) {
            $request->session()->forget('student_id');
            return $this->unauthenticatedResponse($request);
        }

        // Share student with views and attach to request attributes
        view()->share('currentStudent', $student);
        $request->attributes->set('currentStudent', $student);

        return $next($request);
    }

    private function unauthenticatedResponse(Request $request): Response
    {
        if ($request->expectsJson() || $request->is('student/api/*')) {
            return response()->json([
                'message' => 'Sesi belajar telah berakhir. Silakan masuk kembali.',
            ], 401);
        }

        return redirect()->route('student.login');
    }
}
