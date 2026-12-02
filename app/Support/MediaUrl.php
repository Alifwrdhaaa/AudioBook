<?php

namespace App\Support;

use Illuminate\Support\Str;

class MediaUrl
{
    /**
     * Resolve a stored asset path into a root-relative URL safe for local dev and cPanel production.
     */
    public static function resolve(?string $path): ?string
    {
        if (empty($path)) {
            return null;
        }

        $trimmed = trim($path);
        if (Str::startsWith($trimmed, ['http://', 'https://', 'data:'])) {
            return $trimmed;
        }

        $clean = ltrim($trimmed, '/');
        if (Str::startsWith($clean, 'storage/')) {
            $clean = substr($clean, strlen('storage/'));
        } elseif (Str::startsWith($clean, 'public/')) {
            $clean = substr($clean, strlen('public/'));
        } elseif (Str::startsWith($clean, 'media/')) {
            $clean = substr($clean, strlen('media/'));
        }

        return '/media/' . ltrim($clean, '/');
    }

    /**
     * Convert standard YouTube links into privacy-safe embed URLs.
     */
    public static function toYoutubeEmbed(?string $url): ?string
    {
        if (empty($url) || !Str::startsWith($url, ['http://', 'https://'])) {
            return $url;
        }

        if (preg_match('/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/', $url, $matches)) {
            return 'https://www.youtube.com/embed/' . $matches[1];
        }

        return $url;
    }

    public static function isExternalUrl(?string $path): bool
    {
        return !empty($path) && Str::startsWith(trim($path), ['http://', 'https://']);
    }
}

