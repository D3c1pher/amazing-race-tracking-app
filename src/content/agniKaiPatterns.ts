import type { FireMasterPattern } from '../types/agniKai';

export const FIRE_MASTER_PATTERNS = [
  {
    id: 'relentless-flame',
    name: 'Relentless Flame',
    moves: ['Strike', 'Guard', 'Strike', 'Guard', 'Strike'],
  },
  {
    id: 'breathing-ember',
    name: 'Breathing Ember',
    moves: ['Guard', 'Recover', 'Strike', 'Guard', 'Strike'],
  },
  {
    id: 'iron-stance',
    name: 'Iron Stance',
    moves: ['Guard', 'Strike', 'Guard', 'Strike', 'Recover'],
  },
  {
    id: 'burning-rhythm',
    name: 'Burning Rhythm',
    moves: ['Guard', 'Charge', 'Strike', 'Recover', 'Strike'],
  },
  {
    id: 'gathering-storm',
    name: 'Gathering Storm',
    moves: ['Strike', 'Charge', 'Lightning', 'Recover', 'Guard'],
  },
  {
    id: 'false-spark',
    name: 'False Spark',
    moves: ['Strike', 'Charge', 'Recover', 'Guard', 'Strike'],
  },
] as const satisfies readonly FireMasterPattern[];

export function findFireMasterPattern(patternId: string): FireMasterPattern {
  const pattern = FIRE_MASTER_PATTERNS.find((candidate) => candidate.id === patternId);
  if (!pattern) {
    throw new Error(`Unknown Fire Master pattern: ${patternId}`);
  }

  return pattern;
}
