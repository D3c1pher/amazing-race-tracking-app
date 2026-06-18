export type ElementTheme = 'earth' | 'water' | 'air' | 'fire';

export interface DocumentPage {
  id: string;
  imagePath: string;
  alt: string;
  label: string;
  intrinsicWidth: number;
  intrinsicHeight: number;
}

export type StationUtilityKind = 'stopwatch' | 'countdown' | 'lava-crossing' | 'agni-kai';

export interface StationUtility {
  kind: StationUtilityKind;
  label: string;
  route: string;
}

export interface GameStation {
  id: string;
  order: number;
  title: string;
  element: ElementTheme;
  accentColor: `#${string}`;
  pages: readonly DocumentPage[];
  utility?: StationUtility;
}

export interface SchedulePage extends DocumentPage {
  dateLabel?: string;
}
