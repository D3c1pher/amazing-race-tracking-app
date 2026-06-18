import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { GameStation } from '../types/content';
import { ElementMark } from './ElementMark';

interface StationCardProps {
  station: GameStation;
}

export function StationCard({ station }: StationCardProps) {
  const stationStyle = {
    '--station-color': station.accentColor,
  } as CSSProperties;

  return (
    <article
      className="station-card"
      style={stationStyle}
    >
      <span className="station-card__number">Trial {station.order.toString().padStart(2, '0')}</span>
      <ElementMark element={station.element} />
      <span className="station-card__content">
        <span className="station-card__element">{station.element} station</span>
        <span className="station-card__title">{station.title}</span>
      </span>
      <div className="station-card__actions">
        <Link className="station-action station-action--instructions" to={`/stations/${station.id}`}>
          Instructions
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
        </Link>
        {station.utility && (
          <Link className="station-action station-action--utility" to={station.utility.route}>
            {station.utility.label}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
          </Link>
        )}
      </div>
    </article>
  );
}
