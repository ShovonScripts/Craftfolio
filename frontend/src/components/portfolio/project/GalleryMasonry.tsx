'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useState } from 'react';
import type { ProjectMediaItem } from '@/types/api';

const Lightbox = dynamic(
  () =>
    import('@/components/portfolio/project/Lightbox').then(
      (mod) => mod.Lightbox,
    ),
  { ssr: false },
);

export function GalleryMasonry({ items }: { items: ProjectMediaItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const imageItems = items.filter((item) => item.media?.kind === 'image');
  if (imageItems.length === 0) {
    return null;
  }

  return (
    <>
      <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
        {imageItems.map((item, idx) => {
          const media = item.media;
          if (!media) return null;
          const src = media.urls.md ?? media.urls.lg ?? media.urls.original;
          const width = media.width ?? 1200;
          const height = media.height ?? 800;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group block w-full break-inside-avoid overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <Image
                src={src}
                alt={media.alt_text || item.caption || 'Project image'}
                width={width}
                height={height}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              {item.caption && (
                <p className="px-3.5 py-2.5 text-xs text-[var(--fg-muted)]">
                  {item.caption}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {activeIndex !== null && (
        <Lightbox
          items={imageItems}
          activeIndex={activeIndex}
          onClose={() => setActiveIndex(null)}
          onChangeIndex={setActiveIndex}
        />
      )}
    </>
  );
}
