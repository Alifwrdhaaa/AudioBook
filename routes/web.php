<?php

use App\Http\Controllers\Api\AudiobookApiController;
use App\Http\Controllers\Guru\AuthController as GuruAuthController;
use App\Http\Controllers\Guru\ChapterController as GuruChapterController;
use App\Http\Controllers\Guru\DashboardController as GuruDashboardController;
use App\Http\Controllers\Guru\LessonController as GuruLessonController;
use App\Http\Controllers\Guru\ProfileController as GuruProfileController;
use App\Http\Controllers\Guru\QuizQuestionController as GuruQuizQuestionController;
use App\Http\Controllers\Guru\SettingController as GuruSettingController;
use App\Http\Controllers\MediaStreamController;
use Illuminate\Support\Facades\Route;

// Public Student Audiobook SPA (No Login Required)
Route::get('/', fn () => view('audiobook'))->name('audiobook.home');
Route::get('/bab/{slug?}', fn () => view('audiobook'))->name('audiobook.chapter');

// cPanel-safe Media Streaming with Byte-Range Support
Route::get('/media/{path}', [MediaStreamController::class, 'show'])
    ->where('path', '.*')
    ->name('media.stream');

// Public Read-Optimized Student API
Route::prefix('api/v1/audiobook')->name('api.audiobook.')->group(function () {
    Route::get('/bootstrap', [AudiobookApiController::class, 'bootstrap'])->name('bootstrap');
    Route::get('/chapters/{slug}', [AudiobookApiController::class, 'showChapter'])->name('chapters.show');
});

// Convenience redirect for legacy /login bookmarks
Route::get('/login', fn () => redirect()->route('guru.login'))->name('login');

// Single-Role Teacher Dashboard (/guru/*)
Route::prefix('guru')->name('guru.')->group(function () {
    Route::middleware('guest')->group(function () {
        Route::get('/login', [GuruAuthController::class, 'showLogin'])->name('login');
        Route::post('/login', [GuruAuthController::class, 'login'])->middleware('throttle:10,1')->name('login.attempt');
    });

    Route::middleware('auth')->group(function () {
        Route::post('/logout', [GuruAuthController::class, 'logout'])->name('logout');
        Route::get('/dashboard', [GuruDashboardController::class, 'index'])->name('dashboard');

        Route::get('/settings', [GuruSettingController::class, 'edit'])->name('settings.edit');
        Route::put('/settings', [GuruSettingController::class, 'update'])->name('settings.update');

        Route::get('/profile', [GuruProfileController::class, 'edit'])->name('profile.edit');
        Route::put('/profile', [GuruProfileController::class, 'update'])->name('profile.update');
        Route::put('/profile/password', [GuruProfileController::class, 'updatePassword'])->name('profile.password');

        Route::resource('chapters', GuruChapterController::class)->except(['show']);
        Route::resource('chapters.lessons', GuruLessonController::class)->except(['show']);
        Route::resource('chapters.questions', GuruQuizQuestionController::class)->except(['show']);
    });
});
