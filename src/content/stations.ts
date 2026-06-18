import type { GameStation } from '../types/content';

const instructionDimensions = {
  intrinsicWidth: 2550,
  intrinsicHeight: 3300,
} as const;

export const gameStations = [
  {
    id: 'seismic-sense',
    order: 1,
    title: 'Seismic Sense Trial',
    element: 'earth',
    accentColor: '#507020',
    utility: {
      kind: 'stopwatch',
      label: 'Open Stopwatch',
      route: '/stations/seismic-sense/tool',
    },
    pages: [
      {
        id: 'seismic-sense-1',
        imagePath: 'assets/instructions/seismic-sense/page-1.png',
        alt: 'Earth Station Seismic Sense Trial instructions',
        label: 'Page 1',
        ...instructionDimensions,
      },
    ],
  },
  {
    id: 'lava-crossing',
    order: 2,
    title: 'Lava Crossing Trial',
    element: 'earth',
    accentColor: '#58575d',
    utility: {
      kind: 'lava-crossing',
      label: 'Open Opportunity Timer',
      route: '/stations/lava-crossing/tool',
    },
    pages: [
      {
        id: 'lava-crossing-1',
        imagePath: 'assets/instructions/lava-crossing/page-1.png',
        alt: 'Earth Station Lava Crossing Trial instructions',
        label: 'Page 1',
        ...instructionDimensions,
      },
    ],
  },
  {
    id: 'precision-flow',
    order: 3,
    title: 'Precision Flow Trial',
    element: 'water',
    accentColor: '#284088',
    pages: [
      {
        id: 'precision-flow-1',
        imagePath: 'assets/instructions/precision-flow/page-1.png',
        alt: 'Water Station Precision Flow Trial instructions',
        label: 'Page 1',
        ...instructionDimensions,
      },
    ],
  },
  {
    id: 'tui-and-la',
    order: 4,
    title: 'Tui and La Trial',
    element: 'water',
    accentColor: '#406058',
    pages: [
      {
        id: 'tui-and-la-1',
        imagePath: 'assets/instructions/tui-and-la/page-1.png',
        alt: 'Water Station Tui and La Trial instructions',
        label: 'Page 1',
        ...instructionDimensions,
      },
    ],
  },
  {
    id: 'wind-orb-pass',
    order: 5,
    title: 'Wind Orb Pass Trial',
    element: 'air',
    accentColor: '#d07010',
    pages: [
      {
        id: 'wind-orb-pass-1',
        imagePath: 'assets/instructions/wind-orb-pass/page-1.png',
        alt: 'Air Station Wind Orb Pass Trial instructions',
        label: 'Page 1',
        ...instructionDimensions,
      },
    ],
  },
  {
    id: 'air-gauntlet',
    order: 6,
    title: 'Air Gauntlet Trial',
    element: 'air',
    accentColor: '#905020',
    utility: {
      kind: 'stopwatch',
      label: 'Open Stopwatch',
      route: '/stations/air-gauntlet/tool',
    },
    pages: [
      {
        id: 'air-gauntlet-1',
        imagePath: 'assets/instructions/air-gauntlet/page-1.png',
        alt: 'Air Station Air Gauntlet Trial instructions',
        label: 'Page 1',
        ...instructionDimensions,
      },
    ],
  },
  {
    id: 'lightning-redirection',
    order: 7,
    title: 'Lightning Redirection Trial',
    element: 'fire',
    accentColor: '#d0a010',
    utility: {
      kind: 'countdown',
      label: 'Open Countdown Timer',
      route: '/stations/lightning-redirection/tool',
    },
    pages: [
      {
        id: 'lightning-redirection-1',
        imagePath: 'assets/instructions/lightning-redirection/page-1.png',
        alt: 'Fire Station Lightning Redirection Trial instructions',
        label: 'Page 1',
        ...instructionDimensions,
      },
    ],
  },
  {
    id: 'agni-kai',
    order: 8,
    title: 'Agni Kai Trial',
    element: 'fire',
    accentColor: '#983010',
    utility: {
      kind: 'agni-kai',
      label: 'Open Fire Master Tool',
      route: '/stations/agni-kai/tool',
    },
    pages: [
      {
        id: 'agni-kai-1',
        imagePath: 'assets/instructions/agni-kai/page-1.png',
        alt: 'Fire Station Agni Kai Trial rules and objectives',
        label: 'Rules',
        ...instructionDimensions,
      },
      {
        id: 'agni-kai-2',
        imagePath: 'assets/instructions/agni-kai/page-2.png',
        alt: 'Fire Station Agni Kai action reference',
        label: 'Actions',
        ...instructionDimensions,
      },
    ],
  },
] as const satisfies readonly GameStation[];

export function findStation(stationId: string): GameStation | undefined {
  return gameStations.find((station) => station.id === stationId);
}
