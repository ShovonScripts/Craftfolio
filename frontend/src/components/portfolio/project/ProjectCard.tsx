'use client';

import { ArrowUpRight, Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import type { Project } from '@/types/api';

export function ProjectCard({
  project,
  headingLevel = 'h3',
  index,
  featuredLead = false,
}: {
  project: Project;
  headingLevel?: 'h2' | 'h3';
  index?: number;
  featuredLead?: boolean;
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

  const indexLabel =
    index !== undefined ? String(index + 1).padStart(2, '0') : null;

  return (
    <Link
      href={`/work/${project.slug}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] transition-all duration-300 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-[var(--accent)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:scale-[0.99]"
    >
      <div
        className={`relative w-full overflow-hidden bg-[var(--bg)] ${
          featuredLead ? 'aspect-[16/9] md:aspect-[21/9]' : 'aspect-video'
        }`}
      >
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={project.cover?.alt_text || project.title}
            fill
            sizes={
              featuredLead
                ? '(max-width: 768px) 100vw, 1360px'
                : '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw'
            }
            className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]"
          />
        ) : (
          <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[var(--bg)] p-5 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 85% 18%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 52%), linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)',
                backgroundSize: '100% 100%, 40px 40px, 40px 40px',
              }}
            />
            <div className="relative flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--fg-muted)]">
              <span>{indexLabel ? `PRJ // ${indexLabel}` : 'ARCHIVE'}</span>
              {project.client_name && (
                <span className="truncate pl-3">{project.client_name}</span>
              )}
            </div>
            <p
              aria-hidden="true"
              className={`font-display relative line-clamp-2 font-semibold leading-[1.02] tracking-tight text-[var(--fg)]/85 transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-1 ${
                featuredLead ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
              }`}
            >
              {project.title}
            </p>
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

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-65 transition-opacity duration-300 group-hover:opacity-85"
        />

        <span
          aria-hidden="true"
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-white/15 bg-black/55 text-white/90 opacity-0 backdrop-blur-md transition-all duration-300 ease-[var(--ease-out)] group-hover:translate-x-0 group-hover:opacity-100"
        >
          <ArrowUpRight className="h-4 w-4" />
        </span>

        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {project.category && (
              <span className="rounded-[var(--radius-sm)] border border-white/10 bg-black/70 px-2 py-0.5 text-xs font-medium text-zinc-100 backdrop-blur-sm">
                {project.category.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-white/10 bg-black/55 px-2 py-0.5 text-xs capitalize text-zinc-200 backdrop-blur-sm">
              {project.type === 'video' && (
                <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
              )}
              {project.type.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <Heading className="font-display text-lg font-semibold tracking-tight text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
              {project.title}
            </Heading>
            {project.year && (
              <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--fg-muted)]">
                {project.year}
              </span>
            )}
          </div>
          {project.summary && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--fg-muted)]">
              {project.summary}
            </p>
          )}
        </div>

        {project.tools.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[var(--border)]/70 pt-3">
            {project.tools.slice(0, 3).map((tool) => (
              <span
                key={tool}
                className="rounded border border-[var(--border)] bg-[var(--bg)]/60 px-2 py-0.5 font-mono text-[11px] text-[var(--fg-muted)]"
              >
                {tool}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
