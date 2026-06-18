import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadStoredState, saveStoredState } from '../utils/storage';
import { getRemainingMilliseconds } from '../utils/time';

export type CountdownStatus = 'setup' | 'ready' | 'running' | 'paused' | 'complete';

interface CountdownState {
  version: 1;
  configuredMilliseconds: number;
  remainingMilliseconds: number;
  startedAtMilliseconds: number | null;
  status: CountdownStatus;
}

export interface CountdownControls {
  configuredMilliseconds: number;
  remainingMilliseconds: number;
  status: CountdownStatus;
  isRunning: boolean;
  configure: (milliseconds: number) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  changeTime: () => void;
}

const createInitialState = (): CountdownState => ({
  version: 1,
  configuredMilliseconds: 0,
  remainingMilliseconds: 0,
  startedAtMilliseconds: null,
  status: 'setup',
});

function loadCountdownState(storageKey: string): CountdownState {
  const storedState = loadStoredState<CountdownState>(storageKey);
  if (storedState?.version !== 1) {
    return createInitialState();
  }

  if (storedState.status !== 'running') {
    return storedState;
  }

  const remainingMilliseconds = getRemainingMilliseconds(
    storedState.remainingMilliseconds,
    storedState.startedAtMilliseconds,
    Date.now(),
  );

  return remainingMilliseconds === 0
    ? { ...storedState, remainingMilliseconds: 0, startedAtMilliseconds: null, status: 'complete' }
    : storedState;
}

export function useCountdown(
  storageKey: string,
  onComplete: () => void,
): CountdownControls {
  const [state, setState] = useState<CountdownState>(() => loadCountdownState(storageKey));
  const [nowMilliseconds, setNowMilliseconds] = useState(() => Date.now());
  const completionFiredRef = useRef(state.status === 'complete');
  const isRunning = state.status === 'running';

  useEffect(() => {
    saveStoredState(storageKey, state);
  }, [state, storageKey]);

  const remainingMilliseconds = useMemo(
    () => getRemainingMilliseconds(
      state.remainingMilliseconds,
      state.startedAtMilliseconds,
      nowMilliseconds,
    ),
    [nowMilliseconds, state.remainingMilliseconds, state.startedAtMilliseconds],
  );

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
    if (!isRunning || remainingMilliseconds > 0) {
      return;
    }

    if (!completionFiredRef.current) {
      completionFiredRef.current = true;
      onComplete();
    }

    setState((currentState) => (
      currentState.status === 'running'
        ? {
            ...currentState,
            remainingMilliseconds: 0,
            startedAtMilliseconds: null,
            status: 'complete',
          }
        : currentState
    ));
  }, [isRunning, onComplete, remainingMilliseconds]);

  const configure = useCallback((milliseconds: number) => {
    completionFiredRef.current = false;
    setState({
      version: 1,
      configuredMilliseconds: milliseconds,
      remainingMilliseconds: milliseconds,
      startedAtMilliseconds: null,
      status: 'ready',
    });
    setNowMilliseconds(Date.now());
  }, []);

  const start = useCallback(() => {
    completionFiredRef.current = false;
    setState((currentState) => {
      if (currentState.status === 'running' || currentState.remainingMilliseconds <= 0) {
        return currentState;
      }

      return { ...currentState, startedAtMilliseconds: Date.now(), status: 'running' };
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
        remainingMilliseconds: getRemainingMilliseconds(
          currentState.remainingMilliseconds,
          currentState.startedAtMilliseconds,
          now,
        ),
        startedAtMilliseconds: null,
        status: 'paused',
      };
    });
  }, []);

  const reset = useCallback(() => {
    completionFiredRef.current = false;
    setState((currentState) => ({
      ...currentState,
      remainingMilliseconds: currentState.configuredMilliseconds,
      startedAtMilliseconds: null,
      status: currentState.configuredMilliseconds > 0 ? 'ready' : 'setup',
    }));
    setNowMilliseconds(Date.now());
  }, []);

  const changeTime = useCallback(() => {
    completionFiredRef.current = false;
    setState(createInitialState());
    setNowMilliseconds(Date.now());
  }, []);

  return {
    configuredMilliseconds: state.configuredMilliseconds,
    remainingMilliseconds,
    status: state.status,
    isRunning,
    configure,
    start,
    pause,
    reset,
    changeTime,
  };
}
