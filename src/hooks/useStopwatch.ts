import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadStoredState, saveStoredState } from '../utils/storage';
import { getElapsedMilliseconds } from '../utils/time';

interface StopwatchState {
  version: 1;
  elapsedMilliseconds: number;
  startedAtMilliseconds: number | null;
  status: 'paused' | 'running';
}

export interface StopwatchControls {
  elapsedMilliseconds: number;
  isRunning: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
}

const createInitialState = (): StopwatchState => ({
  version: 1,
  elapsedMilliseconds: 0,
  startedAtMilliseconds: null,
  status: 'paused',
});

function loadStopwatchState(storageKey: string): StopwatchState {
  const storedState = loadStoredState<StopwatchState>(storageKey);
  return storedState?.version === 1 ? storedState : createInitialState();
}

export function useStopwatch(storageKey: string): StopwatchControls {
  const [state, setState] = useState<StopwatchState>(() => loadStopwatchState(storageKey));
  const [nowMilliseconds, setNowMilliseconds] = useState(() => Date.now());
  const isRunning = state.status === 'running';

  useEffect(() => {
    saveStoredState(storageKey, state);
  }, [state, storageKey]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const updateNow = () => setNowMilliseconds(Date.now());
    updateNow();
    const intervalId = window.setInterval(updateNow, 31);
    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  const elapsedMilliseconds = useMemo(
    () => getElapsedMilliseconds(
      state.elapsedMilliseconds,
      state.startedAtMilliseconds,
      nowMilliseconds,
    ),
    [nowMilliseconds, state.elapsedMilliseconds, state.startedAtMilliseconds],
  );

  const start = useCallback(() => {
    setState((currentState) => {
      if (currentState.status === 'running') {
        return currentState;
      }

      return {
        ...currentState,
        startedAtMilliseconds: Date.now(),
        status: 'running',
      };
    });
  }, []);

  const pause = useCallback(() => {
    const now = Date.now();
    setState((currentState) => {
      if (currentState.status !== 'running') {
        return currentState;
      }

      return {
        ...currentState,
        elapsedMilliseconds: getElapsedMilliseconds(
          currentState.elapsedMilliseconds,
          currentState.startedAtMilliseconds,
          now,
        ),
        startedAtMilliseconds: null,
        status: 'paused',
      };
    });
  }, []);

  const reset = useCallback(() => {
    setState(createInitialState());
    setNowMilliseconds(Date.now());
  }, []);

  return { elapsedMilliseconds, isRunning, start, pause, reset };
}
