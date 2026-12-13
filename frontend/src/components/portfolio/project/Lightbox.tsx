'use client';

import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, type TouchEvent } from 'react';
import type { ProjectMediaItem } from '@/types/api';

interface LightboxProps {
  items: ProjectMediaItem[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function Lightbox({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);

  const current = items[activeIndex];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < items.length - 1;

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && hasPrev) {
        onChangeIndex(activeIndex - 1);
      } else if (e.key === 'ArrowRight' && hasNext) {
        onChangeIndex(activeIndex + 1);
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, hasNext, hasPrev, onChangeIndex, onClose]);

  if (!current?.media) {
    return null;
  }

  const imgUrl =
    current.media.urls.lg ??
    current.media.urls.md ??
    current.media.urls.original;

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (diff > 50 && hasNext) {
      onChangeIndex(activeIndex + 1);
    } else if (diff < -50 && hasPrev) {
      onChangeIndex(activeIndex - 1);
    }
    touchStartX.current = null;
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={current.caption || current.media.alt_text || 'Image preview'}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
    >
      <div
        className="flex w-full max-w-6xl items-center justify-between pb-3"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="font-mono text-xs text-zinc-400">
          {activeIndex + 1} / {items.length}
        </span>
        <button
          ref={closeBtnRef}
          type="button"
          aria-label="Close lightbox"
          onClick={onClose}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div
        className="relative flex w-full max-w-6xl flex-1 items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {hasPrev && (
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => onChangeIndex(activeIndex - 1)}
            className="absolute left-2 z-10 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-black/70 text-zinc-100 hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
        )}

        <div className="relative h-[70vh] w-full">
          <Image
            src={imgUrl}
            alt={current.media.alt_text || current.caption || 'Gallery image'}
            fill
            sizes="100vw"
            className="object-contain"
          />
        </div>

        {hasNext && (
          <button
            type="button"
            aria-label="Next image"
            onClick={() => onChangeIndex(activeIndex + 1)}
            className="absolute right-2 z-10 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-black/70 text-zinc-100 hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        )}
      </div>

      {current.caption && (
        <p
          className="mt-3 max-w-2xl text-center text-sm text-zinc-300"
          onClick={(e) => e.stopPropagation()}
        >
          {current.caption}
        </p>
      )}
    </div>
  );
}
