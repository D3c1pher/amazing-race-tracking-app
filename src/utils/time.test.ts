import { describe, expect, it } from 'vitest';
import {
  formatCountdown,
  formatStopwatch,
  getElapsedMilliseconds,
  getRemainingMilliseconds,
} from './time';

describe('time utilities', () => {
  it('derives elapsed time from a persisted start timestamp', () => {
    expect(getElapsedMilliseconds(2_000, 10_000, 13_500)).toBe(5_500);
  });

  it('derives and clamps countdown time from a persisted start timestamp', () => {
    expect(getRemainingMilliseconds(10_000, 5_000, 8_500)).toBe(6_500);
    expect(getRemainingMilliseconds(2_000, 5_000, 8_500)).toBe(0);
  });

  it('formats stopwatch and countdown displays', () => {
    expect(formatStopwatch(3_723_450)).toBe('01:02:03.45');
    expect(formatCountdown(61_001)).toBe('01:02');
    expect(formatCountdown(60_000)).toBe('01:00');
  });
});
