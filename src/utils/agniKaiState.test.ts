import { describe, expect, it } from 'vitest';
import { FIRE_MASTER_PATTERNS } from '../content/agniKaiPatterns';
import type { AgniKaiSetup } from '../types/agniKai';
import {
  MAX_REVEALED_MOVES,
  adjustFireMasterHealth,
  advanceAgniKaiTurn,
  calculateFireMasterHealth,
  createAgniKaiGame,
  getCurrentFireMasterAction,
  getCurrentPattern,
  revealNextFireMasterMove,
  undoAgniKaiTurn,
} from './agniKaiState';

const setup: AgniKaiSetup = {
  challengerCount: 12,
  challengerHealth: 1,
  fireMasterHealthMultiplier: 2,
  additionalHealthBonus: 0,
};

const selectFirst = () => 0;

describe('Agni Kai state', () => {
  it('calculates and initializes Fire Master health', () => {
    expect(calculateFireMasterHealth({ ...setup, additionalHealthBonus: 3 })).toBe(27);
    const state = createAgniKaiGame(setup, selectFirst);
    expect(state.currentHealth).toBe(24);
    expect(state.maximumHealth).toBe(24);
    expect(state.turn).toBe(1);
  });

  it('plays a complete pattern before selecting a non-repeating pattern', () => {
    let state = createAgniKaiGame(setup, selectFirst);
    const firstPattern = getCurrentPattern(state);

    firstPattern.moves.forEach((expectedAction, index) => {
      expect(getCurrentFireMasterAction(state)).toBe(expectedAction);
      expect(state.currentActionIndex).toBe(index);
      state = advanceAgniKaiTurn(state, selectFirst);
    });

    expect(state.turn).toBe(6);
    expect(state.currentActionIndex).toBe(0);
    expect(getCurrentPattern(state).id).not.toBe(firstPattern.id);
  });

  it('reveals up to three consecutive actions and consumes one per turn', () => {
    let state = createAgniKaiGame(setup, selectFirst);
    for (let index = 0; index < MAX_REVEALED_MOVES + 1; index += 1) {
      state = revealNextFireMasterMove(state, selectFirst);
    }

    expect(state.revealedMoves).toHaveLength(3);
    expect(state.revealedMoves.map((move) => move.action)).toEqual(
      FIRE_MASTER_PATTERNS[0].moves.slice(1, 4),
    );

    const firstReveal = state.revealedMoves[0];
    state = advanceAgniKaiTurn(state, selectFirst);
    expect(getCurrentFireMasterAction(state)).toBe(firstReveal.action);
    expect(state.revealedMoves).toHaveLength(2);
  });

  it('preselects a different pattern when Read crosses the boundary', () => {
    let state = createAgniKaiGame(setup, selectFirst);
    for (let index = 0; index < 4; index += 1) {
      state = advanceAgniKaiTurn(state, selectFirst);
    }

    const currentPatternId = getCurrentPattern(state).id;
    state = revealNextFireMasterMove(state, selectFirst);
    expect(state.patternQueue).toHaveLength(2);
    expect(state.patternQueue[1]).not.toBe(currentPatternId);
    expect(state.revealedMoves[0].patternId).toBe(state.patternQueue[1]);
    expect(state.revealedMoves[0].actionIndex).toBe(0);
  });

  it('undoes turn state while preserving health changes', () => {
    let state = createAgniKaiGame(setup, selectFirst);
    state = revealNextFireMasterMove(state, selectFirst);
    state = advanceAgniKaiTurn(state, selectFirst);
    state = adjustFireMasterHealth(state, -1);
    const healthAfterDamage = state.currentHealth;

    state = undoAgniKaiTurn(state);
    expect(state.turn).toBe(1);
    expect(state.currentActionIndex).toBe(0);
    expect(state.revealedMoves).toHaveLength(1);
    expect(state.currentHealth).toBe(healthAfterDamage);
    expect(state.undoSnapshot).toBeNull();
  });

  it('clamps health without restricting turn or Read behavior at zero', () => {
    let state = createAgniKaiGame({ ...setup, challengerCount: 1 }, selectFirst);
    state = adjustFireMasterHealth(state, -1);
    state = adjustFireMasterHealth(state, -1);
    expect(state.currentHealth).toBe(0);

    const advancedState = advanceAgniKaiTurn(state, selectFirst);
    const revealedState = revealNextFireMasterMove(advancedState, selectFirst);
    expect(advancedState.turn).toBe(2);
    expect(revealedState.revealedMoves).toHaveLength(1);

    const cappedState = adjustFireMasterHealth(
      { ...state, currentHealth: state.maximumHealth },
      1,
    );
    expect(cappedState.currentHealth).toBe(state.maximumHealth);
  });
});
