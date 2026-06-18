import { DocumentViewer } from '../components/DocumentViewer';
import { schedulePages } from '../content/schedule';

export function SchedulePage() {
  return <DocumentViewer eyebrow="June 19–21, 2026" title="Camp Schedule" pages={schedulePages} />;
}
