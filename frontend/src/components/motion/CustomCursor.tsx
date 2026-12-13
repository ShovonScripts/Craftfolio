'use client';

import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';

export function CustomCursor({ enabled = true }: { enabled?: boolean }) {
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 420, damping: 32, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 420, damping: 32, mass: 0.4 });

  useEffect(() => {
    if (!enabled) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reduced.matches) return;

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      setActive(Boolean(target?.closest('a, button, [role="slider"]')));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled || !visible) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      animate={{
        scale: active ? 1.8 : 1,
        opacity: active ? 0.75 : 0.9,
      }}
      transition={{ duration: 0.15 }}
      className="pointer-events-none fixed left-0 top-0 z-50 -ml-2.5 -mt-2.5 h-5 w-5 rounded-full border border-[var(--accent)] mix-blend-difference"
    />
  );
}
