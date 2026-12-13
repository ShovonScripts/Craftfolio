import { describe, expect, it } from 'vitest';
import { resolveThemePresentation } from './themeTokens';

describe('resolveThemePresentation', () => {
  it('defaults to noir dark palette when theme is missing', () => {
    const res = resolveThemePresentation(undefined, undefined, {});
    expect(res.themeKey).toBe('noir');
    expect(res.vars['--bg']).toBe('#0A0A0B');
    expect(res.vars['--accent']).toBe('#E5B454');
    expect(res.vars['--accent-fg']).toBe('#0A0A0B');
  });

  it('applies studio light palette and vermilion accent', () => {
    const res = resolveThemePresentation(
      'studio',
      {
        bg: '#F4F1EA',
        bg_elevated: '#FFFFFF',
        fg: '#111111',
        fg_muted: '#52525B',
        border: '#E4E0D8',
        accent: '#C92F14',
        accent_fg: '#FFFFFF',
        font_display: 'Instrument Serif',
        font_body: 'Inter',
        motion_level: 'full',
      },
      {},
    );
    expect(res.themeKey).toBe('studio');
    expect(res.vars['--bg']).toBe('#F4F1EA');
    expect(res.vars['--bg-elevated']).toBe('#FFFFFF');
    expect(res.vars['--fg']).toBe('#111111');
    expect(res.vars['--accent-fg']).toBe('#FFFFFF');
    expect(res.vars['--font-display-family']).toBe('var(--font-instrument-serif)');
  });

  it('computes legible accent-fg when accent override is customized', () => {
    const darkAccent = resolveThemePresentation('noir', undefined, {
      accent: '#C92F14',
    });
    expect(darkAccent.vars['--accent-fg']).toBe('#FFFFFF');

    const brightAccent = resolveThemePresentation('studio', undefined, {
      accent: '#E5B454',
    });
    expect(brightAccent.vars['--accent-fg']).toBe('#0A0A0B');
  });
});
