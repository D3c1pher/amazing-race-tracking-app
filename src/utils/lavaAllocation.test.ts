import { describe, expect, it } from 'vitest';
import {
  generateBalancedDurations,
  getOpportunityAllocationBounds,
} from './lavaAllocation';

const predictableRandomValues = [0.1, 0.8, 0.25, 0.65, 0.4, 0.95, 0.3, 0.7];

function createPredictableRandom(): () => number {
  let index = 0;
  return () => {
    const value = predictableRandomValues[index % predictableRandomValues.length];
    index += 1;
    return value;
  };
}

describe('generateBalancedDurations', () => {
  it('creates varied whole-second durations with an exact total', () => {
    const durations = generateBalancedDurations(60, 6, createPredictableRandom());
    const bounds = getOpportunityAllocationBounds(60, 6);

    expect(durations).toHaveLength(6);
    expect(durations.reduce((total, duration) => total + duration, 0)).toBe(60);
    expect(new Set(durations).size).toBeGreaterThan(1);
    durations.forEach((duration) => {
      expect(duration).toBeGreaterThanOrEqual(bounds.minimumSeconds);
      expect(duration).toBeLessThanOrEqual(bounds.maximumSeconds);
    });
  });

  it('supports one opportunity and the minimum feasible allocation', () => {
    expect(generateBalancedDurations(12, 1, createPredictableRandom())).toEqual([12]);
    expect(generateBalancedDurations(4, 4, createPredictableRandom())).toEqual([1, 1, 1, 1]);
  });

  it('rejects impossible or invalid configurations', () => {
    expect(() => generateBalancedDurations(5, 6)).toThrow(/at least one second/i);
    expect(() => generateBalancedDurations(0, 1)).toThrow(/positive whole number/i);
    expect(() => generateBalancedDurations(60, 0)).toThrow(/positive whole number/i);
  });
});
