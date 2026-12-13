'use client';

import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  CRAFTFOLIO_SUCCESS_CHIME_EVENT,
  resolveSoundProfile,
  soundEngine,
} from '@/lib/sound';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], summary, select, input[type="checkbox"], input[type="radio"], [data-sound]';

export function SoundProvider({
  settings,
  children,
}: {
  settings?: Record<string, unknown> | null;
  children: ReactNode;
}) {
  const profile = useMemo(() => resolveSoundProfile(settings), [settings]);
  const lastMouseDownTapRef = useRef(0);

  useEffect(() => {
    if (profile === 'off') {
      return;
    }

    const findInteractiveTarget = (
      target: EventTarget | null,
    ): HTMLElement | null => {
      if (!(target instanceof Element)) {
        return null;
      }
      const el = target.closest(INTERACTIVE_SELECTOR);
      if (!(el instanceof HTMLElement)) {
        return null;
      }
      if (
        el.hasAttribute('disabled') ||
        el.getAttribute('aria-disabled') === 'true'
      ) {
        return null;
      }
      return el;
    };

    const onPointerDown = (event: PointerEvent) => {
      // Mouse clicks play immediately on pointerdown; touch waits for click so scrolling stays silent
      if (event.pointerType !== 'mouse') {
        return;
      }
      if (findInteractiveTarget(event.target)) {
        lastMouseDownTapRef.current = Date.now();
        soundEngine.playTap(profile);
      }
    };

    const onClick = (event: MouseEvent) => {
      if (Date.now() - lastMouseDownTapRef.current < 150) {
        return;
      }
      if (findInteractiveTarget(event.target)) {
        soundEngine.playTap(profile);
      }
    };

    const onSuccess = () => {
      soundEngine.playSuccess();
    };

    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('click', onClick, true);
    window.addEventListener(CRAFTFOLIO_SUCCESS_CHIME_EVENT, onSuccess);

    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener(CRAFTFOLIO_SUCCESS_CHIME_EVENT, onSuccess);
    };
  }, [profile]);

  return <>{children}</>;
}
