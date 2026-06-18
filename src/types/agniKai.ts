export type ChallengerAction = 'Strike' | 'Guard' | 'Charge' | 'Lightning' | 'Read';

export type FireMasterAction = 'Strike' | 'Guard' | 'Charge' | 'Lightning' | 'Recover';

export interface FireMasterPattern {
  id: string;
  name: string;
  moves: readonly FireMasterAction[];
}

export interface AgniKaiSetup {
  challengerCount: number;
  challengerHealth: number;
  fireMasterHealthMultiplier: number;
  additionalHealthBonus: number;
}

export interface RevealedFireMasterMove {
  patternId: string;
  patternName: string;
  actionIndex: number;
  action: FireMasterAction;
}

export interface AgniKaiTurnSnapshot {
  turn: number;
  currentActionIndex: number;
  patternQueue: string[];
  revealedMoves: RevealedFireMasterMove[];
}

export interface AgniKaiSetupState {
  version: 1;
  mode: 'setup';
}

export interface AgniKaiActiveState {
  version: 1;
  mode: 'active';
  setup: AgniKaiSetup;
  maximumHealth: number;
  currentHealth: number;
  turn: number;
  currentActionIndex: number;
  patternQueue: string[];
  revealedMoves: RevealedFireMasterMove[];
  undoSnapshot: AgniKaiTurnSnapshot | null;
}

export type AgniKaiState = AgniKaiSetupState | AgniKaiActiveState;
