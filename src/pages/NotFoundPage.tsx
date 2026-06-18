import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="not-found-page">
      <div className="not-found-page__mark">?</div>
      <p>Trail not found</p>
      <h1>This path is not on the map.</h1>
      <Link to="/">Return to the trials</Link>
    </main>
  );
}
