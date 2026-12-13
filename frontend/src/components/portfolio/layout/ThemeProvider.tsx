'use client';

import { MotionConfig } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import { CustomCursor } from '@/components/motion/CustomCursor';
import { PageTransition } from '@/components/motion/PageTransition';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import type { PublicPortfolio } from '@/types/api';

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
      <SmoothScroll disabled={isReducedMotion} />
      <CustomCursor enabled={customCursorEnabled} />
      <div
        data-theme={themeKey}
        style={style}
        className="min-h-screen bg-[var(--bg)] font-sans text-[var(--fg)] selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]"
      >
        <PageTransition>{children}</PageTransition>
      </div>
    </MotionConfig>
  );
}
