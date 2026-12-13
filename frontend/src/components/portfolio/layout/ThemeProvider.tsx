'use client';

import { MotionConfig } from 'framer-motion';
import dynamic from 'next/dynamic';
import type { CSSProperties, ReactNode } from 'react';
import { PageTransition } from '@/components/motion/PageTransition';
import { SoundProvider } from '@/components/portfolio/SoundProvider';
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

const THEME_FONT_VARS: Record<
  string,
  { display: string; body: string }
> = {
  noir: {
    display: 'var(--font-space-grotesk)',
    body: 'var(--font-inter)',
  },
  studio: {
    display: 'var(--font-instrument-serif)',
    body: 'var(--font-inter)',
  },
  neon: {
    display: 'var(--font-syne)',
    body: 'var(--font-manrope)',
  },
};

export function ThemeProvider({ portfolio, children }: ThemeProviderProps) {
  const themeKey = portfolio.theme?.key ?? 'noir';
  const config = portfolio.theme?.config;
  const fonts = THEME_FONT_VARS[themeKey] ?? THEME_FONT_VARS.noir;

  const accentOverride =
    typeof portfolio.settings?.accent === 'string'
      ? portfolio.settings.accent
      : undefined;
  const isReducedMotion =
    portfolio.settings?.motion_level === 'reduced' ||
    config?.motion_level === 'reduced';
  const customCursorEnabled =
    !isReducedMotion && portfolio.settings?.custom_cursor !== false;

  const style = {
    '--bg': config?.bg ?? '#0A0A0B',
    '--bg-elevated': config?.bg_elevated ?? '#141416',
    '--fg': config?.fg ?? '#F5F5F4',
    '--fg-muted': config?.fg_muted ?? '#A1A1AA',
    '--border': config?.border ?? '#27272A',
    '--accent': accentOverride ?? config?.accent ?? '#E5B454',
    '--accent-fg': config?.accent_fg ?? '#0A0A0B',
    '--accent-secondary':
      config?.accent_secondary ?? accentOverride ?? config?.accent ?? '#E5B454',
    '--font-display-family': fonts.display,
    '--font-body-family': fonts.body,
  } as CSSProperties;

  return (
    <MotionConfig reducedMotion={isReducedMotion ? 'always' : 'user'}>
      <SoundProvider settings={portfolio.settings}>
        {!isReducedMotion && <SmoothScroll disabled={isReducedMotion} />}
        {customCursorEnabled && <CustomCursor enabled={customCursorEnabled} />}
        <div
          data-theme={themeKey}
          style={style}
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
