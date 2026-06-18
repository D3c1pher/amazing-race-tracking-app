import { useEffect, useRef, useState } from 'react';
import type { DocumentPage } from '../types/content';
import { getAssetUrl } from '../utils/assets';
import { FixedBackButton } from './FixedBackButton';

interface DocumentViewerProps {
  eyebrow: string;
  title: string;
  pages: readonly DocumentPage[];
}

export function DocumentViewer({ eyebrow, title, pages }: DocumentViewerProps) {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const pageElements = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];

        if (!visibleEntry) {
          return;
        }

        const nextIndex = Number((visibleEntry.target as HTMLElement).dataset.pageIndex);
        if (!Number.isNaN(nextIndex)) {
          setCurrentPageIndex(nextIndex);
        }
      },
      { rootMargin: '-18% 0px -58% 0px', threshold: [0, 0.15, 0.4] },
    );

    pageElements.current.forEach((element) => {
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [pages]);

  const scrollToPage = (pageIndex: number) => {
    pageElements.current[pageIndex]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="document-viewer">
      <FixedBackButton />
      <header className="document-viewer__header">
        <p>{eyebrow}</p>
        <h1>{title}</h1>
        <span>{pages.length === 1 ? '1 page' : `${pages.length} pages`}</span>
      </header>

      {pages.length > 1 && (
        <nav className="page-jump" aria-label="Document pages">
          <span className="page-jump__status">Page {currentPageIndex + 1} of {pages.length}</span>
          <span className="page-jump__buttons">
            {pages.map((page, pageIndex) => (
              <button
                className={currentPageIndex === pageIndex ? 'is-active' : undefined}
                key={page.id}
                onClick={() => scrollToPage(pageIndex)}
                type="button"
                aria-current={currentPageIndex === pageIndex ? 'page' : undefined}
              >
                {page.label}
              </button>
            ))}
          </span>
        </nav>
      )}

      <section className="document-pages" aria-label={`${title} document`}>
        {pages.map((page, pageIndex) => (
          <figure
            className="document-page"
            data-page-index={pageIndex}
            key={page.id}
            ref={(element) => { pageElements.current[pageIndex] = element; }}
          >
            <figcaption>{page.label}</figcaption>
            <img
              src={getAssetUrl(page.imagePath)}
              alt={page.alt}
              loading={pageIndex === 0 ? 'eager' : 'lazy'}
              decoding="async"
              width={page.intrinsicWidth}
              height={page.intrinsicHeight}
            />
          </figure>
        ))}
      </section>
    </main>
  );
}
