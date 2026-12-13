import type { CSSProperties } from 'react';
import type { ThemeConfig } from '@/types/api';

const THEME_FONT_VARS: Record<string, { display: string; body: string }> = {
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

function contrastTextForHex(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) {
    return '#0A0A0B';
  }
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  if ([r, g, b].some((v) => Number.isNaN(v))) {
    return '#0A0A0B';
  }
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.42 ? '#0A0A0B' : '#FFFFFF';
}

export interface ThemePresentation {
  themeKey: string;
  vars: Record<string, string>;
  style: CSSProperties;
  isReducedMotion: boolean;
  customCursorEnabled: boolean;
}

export function resolveThemePresentation(
  themeKeyInput?: string | null,
  config?: ThemeConfig | null,
  settings?: Record<string, unknown> | null,
): ThemePresentation {
  const themeKey = themeKeyInput || 'noir';
  const fonts = THEME_FONT_VARS[themeKey] ?? THEME_FONT_VARS.noir;

  const accentOverride =
    typeof settings?.accent === 'string' && settings.accent.trim() !== ''
      ? settings.accent.trim()
      : undefined;

  const accent = accentOverride ?? config?.accent ?? '#E5B454';
  const accentFg = accentOverride
    ? contrastTextForHex(accentOverride)
    : (config?.accent_fg ?? '#0A0A0B');

  const isReducedMotion =
    settings?.motion_level === 'reduced' || config?.motion_level === 'reduced';
  const customCursorEnabled =
    !isReducedMotion && settings?.custom_cursor !== false;

  const vars: Record<string, string> = {
    '--bg': config?.bg ?? '#0A0A0B',
    '--bg-elevated': config?.bg_elevated ?? '#141416',
    '--fg': config?.fg ?? '#F5F5F4',
    '--fg-muted': config?.fg_muted ?? '#A1A1AA',
    '--border': config?.border ?? '#27272A',
    '--accent': accent,
    '--accent-fg': accentFg,
    '--accent-secondary': config?.accent_secondary ?? accent,
    '--font-display-family': fonts.display,
    '--font-body-family': fonts.body,
  };

  return {
    themeKey,
    vars,
    style: vars as CSSProperties,
    isReducedMotion,
    customCursorEnabled,
  };
}

export function applyDocumentTheme(presentation: ThemePresentation): void {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  root.setAttribute('data-theme', presentation.themeKey);
  Object.entries(presentation.vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}
