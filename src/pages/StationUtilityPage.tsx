import { Navigate, useParams } from 'react-router-dom';
import { findStation } from '../content/stations';
import { AgniKaiTool } from './tools/AgniKaiTool';
import { CountdownTool } from './tools/CountdownTool';
import { LavaCrossingTool } from './tools/LavaCrossingTool';
import { StopwatchTool } from './tools/StopwatchTool';

export function StationUtilityPage() {
  const { stationId } = useParams<{ stationId: string }>();
  const station = stationId ? findStation(stationId) : undefined;

  if (!station?.utility) {
    return <Navigate replace to="/not-found" />;
  }

  switch (station.utility.kind) {
    case 'stopwatch':
      return <StopwatchTool station={station} />;
    case 'countdown':
      return <CountdownTool station={station} />;
    case 'lava-crossing':
      return <LavaCrossingTool station={station} />;
    case 'agni-kai':
      return <AgniKaiTool station={station} />;
  }
}
