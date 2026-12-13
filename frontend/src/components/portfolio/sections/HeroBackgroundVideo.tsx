'use client';

import { useReducedMotion } from 'framer-motion';

export function HeroBackgroundVideo({
  src,
  poster,
  disabled = false,
}: {
  src: string;
  poster?: string;
  disabled?: boolean;
}) {
  const reducedMotion = useReducedMotion();

  if (disabled || reducedMotion) {
    return null;
  }

  return (
    <video
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster={poster}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
      src={src}
    />
  );
}
