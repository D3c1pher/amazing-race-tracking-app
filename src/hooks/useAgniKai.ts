import { useCallback, useEffect, useState } from 'react';
import type { AgniKaiActiveState, AgniKaiSetup, AgniKaiState } from '../types/agniKai';
import {
  adjustFireMasterHealth,
  advanceAgniKaiTurn,
  createAgniKaiGame,
  createInitialAgniKaiState,
  revealNextFireMasterMove,
  undoAgniKaiTurn,
} from '../utils/agniKaiState';
import { loadStoredState, removeStoredState, saveStoredState } from '../utils/storage';

export interface AgniKaiControls {
  state: AgniKaiState;
  startGame: (setup: AgniKaiSetup) => void;
  decreaseHealth: () => void;
  increaseHealth: () => void;
  nextTurn: () => void;
  undoTurn: () => void;
  readNextAction: () => void;
  resetGame: () => void;
}

function isValidStoredState(state: AgniKaiState | null): state is AgniKaiState {
  if (state?.version !== 1) {
    return false;
  }

  if (state.mode === 'setup') {
    return true;
  }

  return (
    Array.isArray(state.patternQueue)
    && state.patternQueue.length > 0
    && Array.isArray(state.revealedMoves)
    && Number.isSafeInteger(state.currentHealth)
    && Number.isSafeInteger(state.maximumHealth)
  );
}

function loadAgniKaiState(storageKey: string): AgniKaiState {
  const storedState = loadStoredState<AgniKaiState>(storageKey);
  return isValidStoredState(storedState) ? storedState : createInitialAgniKaiState();
}

export function useAgniKai(storageKey: string): AgniKaiControls {
  const [state, setState] = useState<AgniKaiState>(() => loadAgniKaiState(storageKey));

  useEffect(() => {
    saveStoredState(storageKey, state);
  }, [state, storageKey]);

  const updateActiveState = useCallback(
    (update: (activeState: AgniKaiActiveState) => AgniKaiActiveState) => {
      setState((currentState) => (
        currentState.mode === 'active' ? update(currentState) : currentState
      ));
    },
    [],
  );

  const startGame = useCallback((setup: AgniKaiSetup) => {
    setState(createAgniKaiGame(setup));
  }, []);

  const decreaseHealth = useCallback(() => {
    updateActiveState((activeState) => adjustFireMasterHealth(activeState, -1));
  }, [updateActiveState]);

  const increaseHealth = useCallback(() => {
    updateActiveState((activeState) => adjustFireMasterHealth(activeState, 1));
  }, [updateActiveState]);

  const nextTurn = useCallback(() => {
    updateActiveState((activeState) => advanceAgniKaiTurn(activeState));
  }, [updateActiveState]);

  const undoTurn = useCallback(() => {
    updateActiveState(undoAgniKaiTurn);
  }, [updateActiveState]);

  const readNextAction = useCallback(() => {
    updateActiveState((activeState) => revealNextFireMasterMove(activeState));
  }, [updateActiveState]);

  const resetGame = useCallback(() => {
    removeStoredState(storageKey);
    setState(createInitialAgniKaiState());
  }, [storageKey]);

  return {
    state,
    startGame,
    decreaseHealth,
    increaseHealth,
    nextTurn,
    undoTurn,
    readNextAction,
    resetGame,
  };
}
