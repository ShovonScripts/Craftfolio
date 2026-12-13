import { describe, expect, it } from 'vitest';
import { resolveSoundProfile } from './sound';

describe('resolveSoundProfile', () => {
  it('defaults to drop when unset', () => {
    expect(resolveSoundProfile(undefined)).toBe('drop');
    expect(resolveSoundProfile({})).toBe('drop');
  });

  it('returns explicit valid sound profile', () => {
    expect(resolveSoundProfile({ sound_profile: 'tactile' })).toBe('tactile');
    expect(resolveSoundProfile({ sound_profile: 'off' })).toBe('off');
    expect(resolveSoundProfile({ sound_profile: 'drop' })).toBe('drop');
  });

  it('falls back to drop on invalid profile values', () => {
    expect(resolveSoundProfile({ sound_profile: 'loud_horn' })).toBe('drop');
  });
});
