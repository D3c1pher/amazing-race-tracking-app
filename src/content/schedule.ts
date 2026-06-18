import type { SchedulePage } from '../types/content';

const scheduleDimensions = {
  intrinsicWidth: 1080,
  intrinsicHeight: 1348,
} as const;

export const schedulePages = [
  {
    id: 'schedule-overview',
    imagePath: 'assets/schedule/page-1.jpg',
    alt: 'Thrive As One camp program overview for June 19 to 21',
    label: 'Overview',
    ...scheduleDimensions,
  },
  {
    id: 'schedule-june-19',
    imagePath: 'assets/schedule/page-2.jpg',
    alt: 'Rooted Together camp schedule for June 19',
    label: 'June 19',
    dateLabel: 'Rooted Together',
    ...scheduleDimensions,
  },
  {
    id: 'schedule-june-20',
    imagePath: 'assets/schedule/page-3.jpg',
    alt: 'Growing Together camp schedule for June 20',
    label: 'June 20',
    dateLabel: 'Growing Together',
    ...scheduleDimensions,
  },
  {
    id: 'schedule-june-21',
    imagePath: 'assets/schedule/page-4.jpg',
    alt: 'Thriving As One camp schedule for June 21',
    label: 'June 21',
    dateLabel: 'Thriving As One',
    ...scheduleDimensions,
  },
] as const satisfies readonly SchedulePage[];
