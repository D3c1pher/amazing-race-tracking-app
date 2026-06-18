import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateBalancedDurations } from '../utils/lavaAllocation';
import {
  createInitialLavaState,
  createLavaState,
  getCurrentOpportunity,
  getLavaOpportunityRemaining,
  moveCurrentOpportunity,
  normalizeLavaState,
  pauseCurrentOpportunity,
  resetCurrentOpportunity,
  type LavaCrossingState,
  type LavaOpportunity,
} from '../utils/lavaState';
import { loadStoredState, removeStoredState, saveStoredState } from '../utils/storage';

export interface LavaCrossingControls {
  state: LavaCrossingState;
  currentOpportunity: LavaOpportunity | null;
  currentRemainingMilliseconds: number;
  isRunning: boolean;
  configure: (totalSeconds: number, opportunityCount: number) => void;
  play: () => void;
  pause: () => void;
  resetCurrent: () => void;
  previous: () => void;
  next: () => void;
  resetSetup: () => void;
}

function loadLavaState(storageKey: string): LavaCrossingState {
  const storedState = loadStoredState<LavaCrossingState>(storageKey);
  return storedState?.version === 1
    ? normalizeLavaState(storedState, Date.now())
    : createInitialLavaState();
}

export function useLavaCrossing(
  storageKey: string,
  onComplete: () => void,
): LavaCrossingControls {
  const [state, setState] = useState<LavaCrossingState>(() => loadLavaState(storageKey));
  const [nowMilliseconds, setNowMilliseconds] = useState(() => Date.now());
  const completionFiredRef = useRef(false);
  const currentOpportunity = getCurrentOpportunity(state);
  const isRunning = currentOpportunity?.status === 'running';

  useEffect(() => {
    saveStoredState(storageKey, state);
  }, [state, storageKey]);

  const currentRemainingMilliseconds = useMemo(() => (
    currentOpportunity
      ? getLavaOpportunityRemaining(currentOpportunity, nowMilliseconds)
      : 0
  ), [currentOpportunity, nowMilliseconds]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const updateNow = () => setNowMilliseconds(Date.now());
    updateNow();
    const intervalId = window.setInterval(updateNow, 100);
    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning || currentRemainingMilliseconds > 0) {
      return;
    }

    if (!completionFiredRef.current) {
      completionFiredRef.current = true;
      onComplete();
    }

    setState((currentState) => {
      const opportunity = getCurrentOpportunity(currentState);
      if (!opportunity || opportunity.status !== 'running') {
        return currentState;
      }

      const opportunities = currentState.opportunities.map((item, index) => (
        index === currentState.currentIndex
          ? {
              ...item,
              remainingMilliseconds: 0,
              startedAtMilliseconds: null,
              status: 'complete' as const,
            }
          : item
      ));

      return { ...currentState, opportunities };
    });
  }, [currentRemainingMilliseconds, isRunning, onComplete]);

  const configure = useCallback((totalSeconds: number, opportunityCount: number) => {
    completionFiredRef.current = false;
    setState(createLavaState(generateBalancedDurations(totalSeconds, opportunityCount)));
    setNowMilliseconds(Date.now());
  }, []);

  const play = useCallback(() => {
    completionFiredRef.current = false;
    setState((currentState) => {
      const opportunity = getCurrentOpportunity(currentState);
      if (!opportunity || opportunity.status === 'running' || opportunity.remainingMilliseconds <= 0) {
        return currentState;
      }

      const opportunities = currentState.opportunities.map((item, index) => (
        index === currentState.currentIndex
          ? { ...item, startedAtMilliseconds: Date.now(), status: 'running' as const }
          : item
      ));
      return { ...currentState, opportunities };
    });
  }, []);

  const pause = useCallback(() => {
    setState((currentState) => pauseCurrentOpportunity(currentState, Date.now()));
  }, []);

  const resetCurrent = useCallback(() => {
    completionFiredRef.current = false;
    setState(resetCurrentOpportunity);
    setNowMilliseconds(Date.now());
  }, []);

  const previous = useCallback(() => {
    completionFiredRef.current = false;
    setState((currentState) => moveCurrentOpportunity(currentState, -1, Date.now()));
    setNowMilliseconds(Date.now());
  }, []);

  const next = useCallback(() => {
    completionFiredRef.current = false;
    setState((currentState) => moveCurrentOpportunity(currentState, 1, Date.now()));
    setNowMilliseconds(Date.now());
  }, []);

  const resetSetup = useCallback(() => {
    completionFiredRef.current = false;
    removeStoredState(storageKey);
    setState(createInitialLavaState());
    setNowMilliseconds(Date.now());
  }, [storageKey]);

  return {
    state,
    currentOpportunity,
    currentRemainingMilliseconds,
    isRunning,
    configure,
    play,
    pause,
    resetCurrent,
    previous,
    next,
    resetSetup,
  };
}
