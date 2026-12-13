'use client';

import Image from 'next/image';
import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import type { BeforeAfterPair } from '@/types/api';

export function BeforeAfterSlider({ pair }: { pair: BeforeAfterPair }) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const beforeUrl =
    pair.before_media?.urls.lg ??
    pair.before_media?.urls.md ??
    pair.before_media?.urls.original;
  const afterUrl =
    pair.after_media?.urls.lg ??
    pair.after_media?.urls.md ??
    pair.after_media?.urls.original;

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(0, Math.min(100, Math.round(pct))));
  }, []);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(0, p - step));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(100, p + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(100);
    }
  };

  if (!beforeUrl || !afterUrl) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label={`${pair.label_before} and ${pair.label_after} comparison`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={position}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onKeyDown={handleKeyDown}
      className="relative aspect-video w-full select-none overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-black touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      <Image
        src={afterUrl}
        alt={pair.after_media?.alt_text || pair.label_after}
        fill
        sizes="(max-width: 1024px) 100vw, 1200px"
        className="pointer-events-none object-cover"
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Image
          src={beforeUrl}
          alt={pair.before_media?.alt_text || pair.label_before}
          fill
          sizes="(max-width: 1024px) 100vw, 1200px"
          className="object-cover"
        />
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-[var(--radius-sm)] bg-black/75 px-2.5 py-1 text-xs font-medium text-zinc-100 backdrop-blur-sm">
        {pair.label_before}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-[var(--radius-sm)] bg-black/75 px-2.5 py-1 text-xs font-medium text-zinc-100 backdrop-blur-sm">
        {pair.label_after}
      </span>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-[var(--accent)] shadow-[0_0_12px_rgba(0,0,0,0.8)]"
        style={{ left: `${position}%` }}
      >
        <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--accent)] bg-zinc-950/90 text-xs font-bold text-[var(--accent)]">
          ↔
        </div>
      </div>
    </div>
  );
}
