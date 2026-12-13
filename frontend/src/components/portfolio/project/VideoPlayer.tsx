'use client';

import { Play } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import type { Project } from '@/types/api';

function resolveEmbedUrl(url: string): string | null {
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  if (ytMatch) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0`;
  }

  const vimeoMatch = url.match(
    /(?:vimeo\.com\/|player\.vimeo\.com\/video\/)(\d+)/,
  );
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
  }

  return null;
}

export function VideoPlayer({ project }: { project: Project }) {
  const [playing, setPlaying] = useState(false);

  if (!project.video_url) {
    return null;
  }

  const embedUrl = resolveEmbedUrl(project.video_url);
  const posterUrl =
    project.cover?.urls.lg ??
    project.cover?.urls.md ??
    project.cover?.urls.original;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-black">
      {!playing && posterUrl ? (
        <button
          type="button"
          aria-label={`Play ${project.title}`}
          onClick={() => setPlaying(true)}
          className="group relative h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <Image
            src={posterUrl}
            alt={project.cover?.alt_text || project.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1280px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-black/35 transition-colors group-hover:bg-black/20" />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow-2xl transition-transform group-hover:scale-110">
            <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
          </span>
        </button>
      ) : embedUrl ? (
        <iframe
          src={embedUrl}
          title={project.title}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      ) : (
        <video
          controls
          playsInline
          preload="none"
          poster={posterUrl}
          src={project.video_url}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
