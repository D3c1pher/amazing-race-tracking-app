import { useCallback } from 'react';
import { TimeSetupForm } from '../../components/TimeSetupForm';
import { TimerControls } from '../../components/TimerControls';
import { TimerDisplay } from '../../components/TimerDisplay';
import { UtilityShell } from '../../components/UtilityShell';
import { useCompletionAlert } from '../../hooks/useCompletionAlert';
import { useCountdown } from '../../hooks/useCountdown';
import { useWakeLock } from '../../hooks/useWakeLock';
import type { GameStation } from '../../types/content';
import { formatCountdown, SECOND_IN_MILLISECONDS } from '../../utils/time';

interface CountdownToolProps {
  station: GameStation;
}

export function CountdownTool({ station }: CountdownToolProps) {
  const { armAlert, triggerAlert } = useCompletionAlert();
  const handleComplete = useCallback(() => triggerAlert(), [triggerAlert]);
  const countdown = useCountdown(
    `thrive-as-one:utility:${station.id}:countdown:v1`,
    handleComplete,
  );
  useWakeLock(countdown.isRunning);

  if (countdown.status === 'setup') {
    return (
      <UtilityShell station={station} toolName="Countdown Timer">
        <TimeSetupForm
          title="Set the countdown"
          description="Choose the time available for this station round."
          submitLabel="Set Timer"
          onSubmit={(totalSeconds) => countdown.configure(totalSeconds * SECOND_IN_MILLISECONDS)}
        />
      </UtilityShell>
    );
  }

  const handleStart = () => {
    armAlert();
    countdown.start();
  };

  return (
    <UtilityShell station={station} toolName="Countdown Timer">
      <section className="tool-workspace">
        <TimerDisplay
          isComplete={countdown.status === 'complete'}
          label={countdown.status === 'complete' ? 'Time is up' : 'Time remaining'}
          supportingText={countdown.status === 'complete' ? 'The station timer has ended.' : undefined}
          value={formatCountdown(countdown.remainingMilliseconds)}
        />
        <TimerControls
          canStart={countdown.remainingMilliseconds > 0}
          isRunning={countdown.isRunning}
          onPause={countdown.pause}
          onReset={countdown.reset}
          onStart={handleStart}
          startLabel={countdown.status === 'paused' ? 'Resume' : 'Play'}
        />
        <button className="change-setup-button" onClick={countdown.changeTime} type="button">
          Change configured time
        </button>
      </section>
    </UtilityShell>
  );
}
