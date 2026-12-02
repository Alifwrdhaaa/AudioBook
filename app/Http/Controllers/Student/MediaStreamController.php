<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class MediaStreamController extends Controller
{
    /**
     * Stream public storage files safely with HTTP byte-range support for audio and video playback.
     */
    public function show(string $path): BinaryFileResponse
    {
        $cleanPath = ltrim($path, '/');

        if ($cleanPath === '' || str_contains($cleanPath, '..') || str_contains($cleanPath, "\0")) {
            abort(404);
        }

        $disk = Storage::disk('public');
        if (!$disk->exists($cleanPath)) {
            abort(404);
        }

        $fullPath = $disk->path($cleanPath);
        if (!is_file($fullPath)) {
            abort(404);
        }

        return response()->file($fullPath, [
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }
}

