import { describe, expect, it } from 'vitest';
import {
  createLavaState,
  moveCurrentOpportunity,
  normalizeLavaState,
  resetCurrentOpportunity,
} from './lavaState';

describe('Lava Crossing state', () => {
  it('pauses and preserves a running opportunity when navigating', () => {
    const state = createLavaState([12, 8]);
    state.opportunities[0] = {
      ...state.opportunities[0],
      status: 'running',
      startedAtMilliseconds: 10_000,
    };

    const movedState = moveCurrentOpportunity(state, 1, 13_000);
    expect(movedState.currentIndex).toBe(1);
    expect(movedState.opportunities[0].status).toBe('paused');
    expect(movedState.opportunities[0].remainingMilliseconds).toBe(9_000);
  });

  it('resets only the selected opportunity', () => {
    const state = createLavaState([12, 8]);
    state.opportunities[0] = {
      ...state.opportunities[0],
      remainingMilliseconds: 2_000,
      status: 'paused',
    };

    const resetState = resetCurrentOpportunity(state);
    expect(resetState.opportunities[0].remainingMilliseconds).toBe(12_000);
    expect(resetState.opportunities[0].status).toBe('ready');
    expect(resetState.opportunities[1].remainingMilliseconds).toBe(8_000);
  });

  it('marks an expired persisted opportunity complete without advancing', () => {
    const state = createLavaState([4, 5]);
    state.opportunities[0] = {
      ...state.opportunities[0],
      status: 'running',
      startedAtMilliseconds: 1_000,
    };

    const restoredState = normalizeLavaState(state, 6_000);
    expect(restoredState.currentIndex).toBe(0);
    expect(restoredState.opportunities[0].status).toBe('complete');
    expect(restoredState.opportunities[0].remainingMilliseconds).toBe(0);
  });
});
