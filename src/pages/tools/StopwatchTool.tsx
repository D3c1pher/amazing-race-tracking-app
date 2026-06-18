import { TimerControls } from '../../components/TimerControls';
import { TimerDisplay } from '../../components/TimerDisplay';
import { UtilityShell } from '../../components/UtilityShell';
import { useStopwatch } from '../../hooks/useStopwatch';
import { useWakeLock } from '../../hooks/useWakeLock';
import type { GameStation } from '../../types/content';
import { formatStopwatch } from '../../utils/time';

interface StopwatchToolProps {
  station: GameStation;
}

export function StopwatchTool({ station }: StopwatchToolProps) {
  const stopwatch = useStopwatch(`thrive-as-one:utility:${station.id}:stopwatch:v1`);
  useWakeLock(stopwatch.isRunning);

  return (
    <UtilityShell station={station} toolName="Stopwatch">
      <section className="tool-workspace">
        <TimerDisplay
          label={stopwatch.isRunning ? 'Timing in progress' : 'Elapsed time'}
          value={formatStopwatch(stopwatch.elapsedMilliseconds)}
        />
        <TimerControls
          isRunning={stopwatch.isRunning}
          onPause={stopwatch.pause}
          onReset={stopwatch.reset}
          onStart={stopwatch.start}
          startLabel={stopwatch.elapsedMilliseconds > 0 ? 'Resume' : 'Start'}
        />
      </section>
    </UtilityShell>
  );
}
