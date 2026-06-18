import { getRemainingMilliseconds } from './time';

export type LavaOpportunityStatus = 'ready' | 'running' | 'paused' | 'complete';

export interface LavaOpportunity {
  id: number;
  durationSeconds: number;
  remainingMilliseconds: number;
  startedAtMilliseconds: number | null;
  status: LavaOpportunityStatus;
}

export interface LavaCrossingState {
  version: 1;
  mode: 'setup' | 'active';
  totalSeconds: number;
  currentIndex: number;
  opportunities: LavaOpportunity[];
}

export const createInitialLavaState = (): LavaCrossingState => ({
  version: 1,
  mode: 'setup',
  totalSeconds: 0,
  currentIndex: 0,
  opportunities: [],
});

export function createLavaState(durations: number[]): LavaCrossingState {
  return {
    version: 1,
    mode: 'active',
    totalSeconds: durations.reduce((total, duration) => total + duration, 0),
    currentIndex: 0,
    opportunities: durations.map((durationSeconds, index) => ({
      id: index + 1,
      durationSeconds,
      remainingMilliseconds: durationSeconds * 1_000,
      startedAtMilliseconds: null,
      status: 'ready',
    })),
  };
}

export function getCurrentOpportunity(state: LavaCrossingState): LavaOpportunity | null {
  return state.opportunities[state.currentIndex] ?? null;
}

export function getLavaOpportunityRemaining(
  opportunity: LavaOpportunity,
  nowMilliseconds: number,
): number {
  return getRemainingMilliseconds(
    opportunity.remainingMilliseconds,
    opportunity.startedAtMilliseconds,
    nowMilliseconds,
  );
}

export function pauseCurrentOpportunity(
  state: LavaCrossingState,
  nowMilliseconds: number,
): LavaCrossingState {
  const currentOpportunity = getCurrentOpportunity(state);
  if (!currentOpportunity || currentOpportunity.status !== 'running') {
    return state;
  }

  const remainingMilliseconds = getLavaOpportunityRemaining(currentOpportunity, nowMilliseconds);
  const opportunities = state.opportunities.map((opportunity, index) => (
    index === state.currentIndex
      ? {
          ...opportunity,
          remainingMilliseconds,
          startedAtMilliseconds: null,
          status: remainingMilliseconds === 0 ? 'complete' as const : 'paused' as const,
        }
      : opportunity
  ));

  return { ...state, opportunities };
}

export function moveCurrentOpportunity(
  state: LavaCrossingState,
  direction: -1 | 1,
  nowMilliseconds: number,
): LavaCrossingState {
  const pausedState = pauseCurrentOpportunity(state, nowMilliseconds);
  const nextIndex = Math.min(
    pausedState.opportunities.length - 1,
    Math.max(0, pausedState.currentIndex + direction),
  );

  return { ...pausedState, currentIndex: nextIndex };
}

export function resetCurrentOpportunity(state: LavaCrossingState): LavaCrossingState {
  const opportunities = state.opportunities.map((opportunity, index) => (
    index === state.currentIndex
      ? {
          ...opportunity,
          remainingMilliseconds: opportunity.durationSeconds * 1_000,
          startedAtMilliseconds: null,
          status: 'ready' as const,
        }
      : opportunity
  ));

  return { ...state, opportunities };
}

export function normalizeLavaState(
  state: LavaCrossingState,
  nowMilliseconds: number,
): LavaCrossingState {
  const opportunities = state.opportunities.map((opportunity) => {
    if (opportunity.status !== 'running') {
      return opportunity;
    }

    const remainingMilliseconds = getLavaOpportunityRemaining(opportunity, nowMilliseconds);
    return remainingMilliseconds === 0
      ? {
          ...opportunity,
          remainingMilliseconds: 0,
          startedAtMilliseconds: null,
          status: 'complete' as const,
        }
      : opportunity;
  });

  return { ...state, opportunities };
}
