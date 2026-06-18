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
    <Link
      className="station-card"
      style={stationStyle}
      to={`/stations/${station.id}`}
    >
      <span className="station-card__number">Trial {station.order.toString().padStart(2, '0')}</span>
      <ElementMark element={station.element} />
      <span className="station-card__content">
        <span className="station-card__element">{station.element} station</span>
        <span className="station-card__title">{station.title}</span>
      </span>
      <span className="station-card__action">
        View instructions
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
      </span>
    </Link>
  );
}
