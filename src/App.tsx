import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SchedulePage } from './pages/SchedulePage';
import { StationInstructionsPage } from './pages/StationInstructionsPage';
import { StationUtilityPage } from './pages/StationUtilityPage';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/stations/:stationId" element={<StationInstructionsPage />} />
        <Route path="/stations/:stationId/tool" element={<StationUtilityPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/not-found" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/not-found" replace />} />
      </Routes>
    </HashRouter>
  );
}
