import { Navigate, useParams } from 'react-router-dom';
import { DocumentViewer } from '../components/DocumentViewer';
import { findStation } from '../content/stations';

export function StationInstructionsPage() {
  const { stationId } = useParams<{ stationId: string }>();
  const station = stationId ? findStation(stationId) : undefined;

  if (!station) {
    return <Navigate to="/not-found" replace />;
  }

  return (
    <DocumentViewer
      eyebrow={`${station.element} station · Trial ${station.order.toString().padStart(2, '0')}`}
      title={station.title}
      pages={station.pages}
    />
  );
}
