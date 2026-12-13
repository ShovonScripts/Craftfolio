'use client';

import { MotionConfig } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, type ReactNode } from 'react';
import { PageTransition } from '@/components/motion/PageTransition';
import { SoundProvider } from '@/components/portfolio/SoundProvider';
import {
  applyDocumentTheme,
  resolveThemePresentation,
} from '@/lib/themeTokens';
import type { PublicPortfolio } from '@/types/api';

const CustomCursor = dynamic(
  () =>
    import('@/components/motion/CustomCursor').then((mod) => mod.CustomCursor),
  { ssr: false },
);

const SmoothScroll = dynamic(
  () =>
    import('@/components/motion/SmoothScroll').then((mod) => mod.SmoothScroll),
  { ssr: false },
);

interface ThemeProviderProps {
  portfolio: PublicPortfolio;
  children: ReactNode;
}

export function ThemeProvider({ portfolio, children }: ThemeProviderProps) {
  const presentation = useMemo(
    () =>
      resolveThemePresentation(
        portfolio.theme?.key,
        portfolio.theme?.config,
        portfolio.settings,
      ),
    [portfolio.theme?.key, portfolio.theme?.config, portfolio.settings],
  );

  useEffect(() => {
    applyDocumentTheme(presentation);
  }, [presentation]);

  return (
    <MotionConfig reducedMotion={presentation.isReducedMotion ? 'always' : 'user'}>
      <SoundProvider settings={portfolio.settings}>
        {!presentation.isReducedMotion && (
          <SmoothScroll disabled={presentation.isReducedMotion} />
        )}
        {presentation.customCursorEnabled && (
          <CustomCursor enabled={presentation.customCursorEnabled} />
        )}
        <div
          data-theme={presentation.themeKey}
          style={presentation.style}
          className="min-h-screen bg-[var(--bg)] font-sans text-[var(--fg)] selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]"
        >
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius-sm)] focus:bg-[var(--accent)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[var(--accent-fg)] focus:outline-none focus:ring-2 focus:ring-[var(--fg)]"
          >
            Skip to main content
          </a>
          <PageTransition>{children}</PageTransition>
        </div>
      </SoundProvider>
    </MotionConfig>
  );
}
