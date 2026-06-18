import {
  FIRE_MASTER_PATTERNS,
  findFireMasterPattern,
} from '../content/agniKaiPatterns';
import type {
  AgniKaiActiveState,
  AgniKaiSetup,
  AgniKaiState,
  AgniKaiTurnSnapshot,
  FireMasterAction,
  RevealedFireMasterMove,
} from '../types/agniKai';

export const DEFAULT_AGNI_KAI_SETUP: AgniKaiSetup = {
  challengerCount: 12,
  challengerHealth: 1,
  fireMasterHealthMultiplier: 2,
  additionalHealthBonus: 0,
};

export const MAX_REVEALED_MOVES = 3;

export const createInitialAgniKaiState = (): AgniKaiState => ({
  version: 1,
  mode: 'setup',
});

export function calculateFireMasterHealth(setup: AgniKaiSetup): number {
  return (
    setup.challengerCount
    * setup.challengerHealth
    * setup.fireMasterHealthMultiplier
  ) + setup.additionalHealthBonus;
}

export function validateAgniKaiSetup(setup: AgniKaiSetup): string | null {
  const requiredPositiveValues = [
    setup.challengerCount,
    setup.challengerHealth,
    setup.fireMasterHealthMultiplier,
  ];

  if (requiredPositiveValues.some((value) => !Number.isSafeInteger(value) || value < 1)) {
    return 'Challengers, challenger health, and multiplier must be positive whole numbers.';
  }

  if (!Number.isSafeInteger(setup.additionalHealthBonus) || setup.additionalHealthBonus < 0) {
    return 'Additional health bonus must be a non-negative whole number.';
  }

  if (!Number.isSafeInteger(calculateFireMasterHealth(setup))) {
    return 'The calculated Fire Master health is too large.';
  }

  return null;
}

export function selectRandomPatternId(
  excludedPatternId: string | null,
  random: () => number = Math.random,
): string {
  const candidates = excludedPatternId
    ? FIRE_MASTER_PATTERNS.filter((pattern) => pattern.id !== excludedPatternId)
    : FIRE_MASTER_PATTERNS;
  const randomValue = Math.min(0.999999999, Math.max(0, random()));
  return candidates[Math.floor(randomValue * candidates.length)].id;
}

export function createAgniKaiGame(
  setup: AgniKaiSetup,
  random: () => number = Math.random,
): AgniKaiActiveState {
  const validationError = validateAgniKaiSetup(setup);
  if (validationError) {
    throw new Error(validationError);
  }

  const maximumHealth = calculateFireMasterHealth(setup);
  return {
    version: 1,
    mode: 'active',
    setup: { ...setup },
    maximumHealth,
    currentHealth: maximumHealth,
    turn: 1,
    currentActionIndex: 0,
    patternQueue: [selectRandomPatternId(null, random)],
    revealedMoves: [],
    undoSnapshot: null,
  };
}

export function getCurrentPattern(state: AgniKaiActiveState) {
  return findFireMasterPattern(state.patternQueue[0]);
}

export function getCurrentFireMasterAction(state: AgniKaiActiveState): FireMasterAction {
  return getCurrentPattern(state).moves[state.currentActionIndex];
}

function ensurePatternQueueForOffset(
  state: AgniKaiActiveState,
  offset: number,
  random: () => number,
): AgniKaiActiveState {
  const currentPattern = getCurrentPattern(state);
  const absoluteIndex = state.currentActionIndex + offset;
  const requiredPatternIndex = Math.floor(absoluteIndex / currentPattern.moves.length);
  const patternQueue = [...state.patternQueue];

  while (patternQueue.length <= requiredPatternIndex) {
    patternQueue.push(selectRandomPatternId(patternQueue[patternQueue.length - 1], random));
  }

  return patternQueue.length === state.patternQueue.length
    ? state
    : { ...state, patternQueue };
}

function getMoveAtOffset(
  state: AgniKaiActiveState,
  offset: number,
): RevealedFireMasterMove {
  const movesPerPattern = getCurrentPattern(state).moves.length;
  const absoluteIndex = state.currentActionIndex + offset;
  const patternQueueIndex = Math.floor(absoluteIndex / movesPerPattern);
  const actionIndex = absoluteIndex % movesPerPattern;
  const pattern = findFireMasterPattern(state.patternQueue[patternQueueIndex]);

  return {
    patternId: pattern.id,
    patternName: pattern.name,
    actionIndex,
    action: pattern.moves[actionIndex],
  };
}

export function revealNextFireMasterMove(
  state: AgniKaiActiveState,
  random: () => number = Math.random,
): AgniKaiActiveState {
  if (state.revealedMoves.length >= MAX_REVEALED_MOVES) {
    return state;
  }

  const offset = state.revealedMoves.length + 1;
  const stateWithQueue = ensurePatternQueueForOffset(state, offset, random);
  const revealedMove = getMoveAtOffset(stateWithQueue, offset);

  return {
    ...stateWithQueue,
    revealedMoves: [...stateWithQueue.revealedMoves, revealedMove],
  };
}

function createTurnSnapshot(state: AgniKaiActiveState): AgniKaiTurnSnapshot {
  return {
    turn: state.turn,
    currentActionIndex: state.currentActionIndex,
    patternQueue: [...state.patternQueue],
    revealedMoves: state.revealedMoves.map((move) => ({ ...move })),
  };
}

export function advanceAgniKaiTurn(
  state: AgniKaiActiveState,
  random: () => number = Math.random,
): AgniKaiActiveState {
  const currentPattern = getCurrentPattern(state);
  const isLastAction = state.currentActionIndex === currentPattern.moves.length - 1;
  let patternQueue = [...state.patternQueue];
  let currentActionIndex = state.currentActionIndex + 1;

  if (isLastAction) {
    if (patternQueue.length === 1) {
      patternQueue.push(selectRandomPatternId(patternQueue[0], random));
    }
    patternQueue = patternQueue.slice(1);
    currentActionIndex = 0;
  }

  return {
    ...state,
    turn: state.turn + 1,
    currentActionIndex,
    patternQueue,
    revealedMoves: state.revealedMoves.slice(1),
    undoSnapshot: createTurnSnapshot(state),
  };
}

export function undoAgniKaiTurn(state: AgniKaiActiveState): AgniKaiActiveState {
  if (!state.undoSnapshot) {
    return state;
  }

  return {
    ...state,
    turn: state.undoSnapshot.turn,
    currentActionIndex: state.undoSnapshot.currentActionIndex,
    patternQueue: [...state.undoSnapshot.patternQueue],
    revealedMoves: state.undoSnapshot.revealedMoves.map((move) => ({ ...move })),
    undoSnapshot: null,
  };
}

export function adjustFireMasterHealth(
  state: AgniKaiActiveState,
  amount: -1 | 1,
): AgniKaiActiveState {
  return {
    ...state,
    currentHealth: Math.min(
      state.maximumHealth,
      Math.max(0, state.currentHealth + amount),
    ),
  };
}
