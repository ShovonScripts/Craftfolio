'use client';

import { Film, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import type { Project } from '@/types/api';

export function ProjectCard({
  project,
  headingLevel = 'h3',
}: {
  project: Project;
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovering, setHovering] = useState(false);

  const coverUrl =
    project.cover?.urls.lg ??
    project.cover?.urls.md ??
    project.cover?.urls.original;
  const previewUrl = project.preview?.urls.original;

  const handleMouseEnter = () => {
    if (!previewUrl) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    setHovering(true);
    void videoRef.current?.play().catch(() => {});
  };

  const handleMouseLeave = () => {
    setHovering(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <Link
      href={`/work/${project.slug}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group block overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] transition-transform duration-300 ease-[var(--ease-out)] hover:scale-[1.02] hover:border-[var(--accent)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={project.cover?.alt_text || project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--fg-muted)]">
            {project.type === 'video' ? (
              <Film className="h-8 w-8 opacity-50" aria-hidden="true" />
            ) : (
              <ImageIcon className="h-8 w-8 opacity-50" aria-hidden="true" />
            )}
          </div>
        )}

        {previewUrl && (
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            src={previewUrl}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
              hovering ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-80" />
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          {project.category && (
            <span className="rounded-full bg-black/70 px-2.5 py-0.5 text-xs font-medium text-zinc-200 backdrop-blur-sm">
              {project.category.name}
            </span>
          )}
          <span className="rounded-full bg-black/60 px-2.5 py-0.5 text-xs capitalize text-zinc-300 backdrop-blur-sm">
            {project.type.replace('_', ' ')}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <Heading className="font-display text-lg font-semibold tracking-tight text-[var(--fg)] group-hover:text-[var(--accent)]">
            {project.title}
          </Heading>
          {project.year && (
            <span className="font-mono text-xs text-[var(--fg-muted)]">
              {project.year}
            </span>
          )}
        </div>
        {project.summary && (
          <p className="mt-1.5 line-clamp-2 text-sm text-[var(--fg-muted)]">
            {project.summary}
          </p>
        )}
      </div>
    </Link>
  );
}
