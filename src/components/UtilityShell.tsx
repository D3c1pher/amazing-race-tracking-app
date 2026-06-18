import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { GameStation } from '../types/content';
import { ElementMark } from './ElementMark';
import { FixedBackButton } from './FixedBackButton';

interface UtilityShellProps {
  station: GameStation;
  toolName: string;
  children: ReactNode;
  topAction?: ReactNode;
}

export function UtilityShell({ station, toolName, children, topAction }: UtilityShellProps) {
  const utilityStyle = {
    '--station-color': station.accentColor,
  } as CSSProperties;

  return (
    <main className="utility-page" style={utilityStyle}>
      <FixedBackButton />
      <section className="utility-shell">
        <header className="utility-header">
          <div className="utility-header__station">
            <ElementMark element={station.element} />
            <div>
              <p>{station.element} station · Trial {station.order.toString().padStart(2, '0')}</p>
              <h1>{station.title}</h1>
            </div>
          </div>
          {topAction && <div className="utility-header__action">{topAction}</div>}
          <div className="utility-header__tool-row">
            <span>{toolName}</span>
            <Link to={`/stations/${station.id}`}>View instructions</Link>
          </div>
        </header>
        {children}
      </section>
    </main>
  );
}
