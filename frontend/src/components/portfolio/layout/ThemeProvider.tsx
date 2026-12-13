'use client';

import { MotionConfig } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import type { PublicPortfolio } from '@/types/api';

interface ThemeProviderProps {
  portfolio: PublicPortfolio;
  children: ReactNode;
}

export function ThemeProvider({ portfolio, children }: ThemeProviderProps) {
  const config = portfolio.theme?.config;
  const accentOverride =
    typeof portfolio.settings?.accent === 'string'
      ? portfolio.settings.accent
      : undefined;
  const motionLevel =
    portfolio.settings?.motion_level === 'reduced' ||
    config?.motion_level === 'reduced'
      ? 'always'
      : 'user';

  const style = {
    '--bg': config?.bg ?? '#0A0A0B',
    '--bg-elevated': config?.bg_elevated ?? '#141416',
    '--fg': config?.fg ?? '#F5F5F4',
    '--fg-muted': config?.fg_muted ?? '#A1A1AA',
    '--border': config?.border ?? '#27272A',
    '--accent': accentOverride ?? config?.accent ?? '#E5B454',
    '--accent-fg': config?.accent_fg ?? '#0A0A0B',
  } as CSSProperties;

  return (
    <MotionConfig reducedMotion={motionLevel}>
      <div
        style={style}
        className="min-h-screen bg-[var(--bg)] text-[var(--fg)] selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]"
      >
        {children}
      </div>
    </MotionConfig>
  );
}
