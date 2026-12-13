<?php

namespace App\Services;

use App\Enums\VideoProvider;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use Throwable;

class OEmbedService
{
    /**
     * Resolves YouTube or Vimeo metadata and embed URL from a public video URL.
     *
     * @return array{provider: string, thumbnail_url: string|null, title: string|null, embed_url: string}
     */
    public function resolve(string $url): array
    {
        if ($youtubeId = $this->extractYouTubeId($url)) {
            return $this->resolveYouTube($youtubeId);
        }

        if ($vimeoId = $this->extractVimeoId($url)) {
            return $this->resolveVimeo($vimeoId);
        }

        throw ValidationException::withMessages([
            'url' => ['Only valid YouTube and Vimeo URLs are supported.'],
        ]);
    }

    /**
     * @return array{provider: string, thumbnail_url: string|null, title: string|null, embed_url: string}
     */
    private function resolveYouTube(string $videoId): array
    {
        $canonicalUrl = "https://www.youtube.com/watch?v={$videoId}";
        $embedUrl = "https://www.youtube-nocookie.com/embed/{$videoId}";
        $title = null;
        $thumbnailUrl = "https://i.ytimg.com/vi/{$videoId}/hqdefault.jpg";

        try {
            $response = Http::timeout(5)->get('https://www.youtube.com/oembed', [
                'url' => $canonicalUrl,
                'format' => 'json',
            ]);

            if ($response->successful()) {
                $payload = $response->json();
                $title = is_string($payload['title'] ?? null) ? $payload['title'] : null;
                if (is_string($payload['thumbnail_url'] ?? null)) {
                    $thumbnailUrl = $payload['thumbnail_url'];
                }
            }
        } catch (Throwable) {
            // Fall back to deterministic thumbnail and embed URL.
        }

        return [
            'provider' => VideoProvider::YouTube->value,
            'thumbnail_url' => $thumbnailUrl,
            'title' => $title,
            'embed_url' => $embedUrl,
        ];
    }

    /**
     * @return array{provider: string, thumbnail_url: string|null, title: string|null, embed_url: string}
     */
    private function resolveVimeo(string $videoId): array
    {
        $canonicalUrl = "https://vimeo.com/{$videoId}";
        $embedUrl = "https://player.vimeo.com/video/{$videoId}";
        $title = null;
        $thumbnailUrl = null;

        try {
            $response = Http::timeout(5)->get('https://vimeo.com/api/oembed.json', [
                'url' => $canonicalUrl,
            ]);

            if ($response->successful()) {
                $payload = $response->json();
                $title = is_string($payload['title'] ?? null) ? $payload['title'] : null;
                $thumbnailUrl = is_string($payload['thumbnail_url'] ?? null) ? $payload['thumbnail_url'] : null;
            }
        } catch (Throwable) {
            // Fall back to deterministic embed URL.
        }

        return [
            'provider' => VideoProvider::Vimeo->value,
            'thumbnail_url' => $thumbnailUrl,
            'title' => $title,
            'embed_url' => $embedUrl,
        ];
    }

    private function extractYouTubeId(string $url): ?string
    {
        $pattern = '/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/';
        if (preg_match($pattern, $url, $matches) === 1) {
            return $matches[1];
        }

        return null;
    }

    private function extractVimeoId(string $url): ?string
    {
        $pattern = '/(?:vimeo\.com\/|player\.vimeo\.com\/video\/)(\d+)/';
        if (preg_match($pattern, $url, $matches) === 1) {
            return $matches[1];
        }

        return null;
    }
}
