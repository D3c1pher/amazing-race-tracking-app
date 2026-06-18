import type { ElementTheme } from '../types/content';

interface ElementMarkProps {
  element: ElementTheme;
}

export function ElementMark({ element }: ElementMarkProps) {
  return (
    <span className={`element-mark element-mark--${element}`} aria-hidden="true">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        {element === 'earth' && <path d="M24 5 42 24 24 43 6 24Zm0 10-9 9 9 9 9-9Z" />}
        {element === 'water' && <path d="M24 4c7 10 15 19 15 28a15 15 0 0 1-30 0c0-9 8-18 15-28Zm-9 28c2 5 6 7 12 6-7-3-9-8-7-15-4 3-6 6-5 9Z" />}
        {element === 'air' && <path d="M8 19h23c5 0 7-7 2-9-3-1-5 1-5 4M6 25h33c5 0 5 8 0 8h-8m-23-2h15c5 0 6 7 2 9-3 2-6 0-6-3" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />}
        {element === 'fire' && <path d="M27 3c2 9-4 11-1 17 2 3 5 3 6-2 6 6 9 12 6 19-3 8-12 10-19 7C8 40 6 29 12 20c0 6 4 7 7 5 5-4 1-12 8-22Zm-3 25c-5 4-6 10-1 13 5 1 9-2 8-7-1-3-4-4-3-8-1 2-2 3-4 2Z" />}
      </svg>
    </span>
  );
}
