import { Link } from 'react-router-dom';
import { StationCard } from '../components/StationCard';
import { gameStations } from '../content/stations';
import { getAssetUrl } from '../utils/assets';

export function HomePage() {
  return (
    <main className="home-page">
      <section className="hero" aria-labelledby="hero-heading">
        <h1 className="sr-only" id="hero-heading">Youth Ministry: Thrive As One</h1>
        <img
          src={getAssetUrl('assets/hero/thrive-as-one.jpg')}
          alt="Youth Ministry Thrive As One"
          width="1920"
          height="1080"
        />
      </section>

      <section className="home-shell">
        <Link className="schedule-cta" to="/schedule">
          <span className="schedule-cta__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M6 3v3m12-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Zm3 8h3v3H8Z" /></svg>
          </span>
          <span>
            <small>June 19–21, 2026</small>
            <strong>View Camp Schedule</strong>
          </span>
          <svg className="schedule-cta__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
        </Link>

        <header className="trials-heading">
          <span>Thrive As One</span>
          <h2>Trials</h2>
          <p>Choose a station to view its complete instructions.</p>
        </header>

        <section className="station-grid" aria-label="Game station instructions">
          {gameStations.map((station) => <StationCard key={station.id} station={station} />)}
        </section>

        <footer className="site-footer">
          <span aria-hidden="true">◆</span>
          <p>Visayas Youth Ministry Retreat</p>
          <span aria-hidden="true">◆</span>
        </footer>
      </section>
    </main>
  );
}
