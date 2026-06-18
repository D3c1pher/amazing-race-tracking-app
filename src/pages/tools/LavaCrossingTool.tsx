import { useCallback, useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { TimeSetupForm } from '../../components/TimeSetupForm';
import { TimerControls } from '../../components/TimerControls';
import { TimerDisplay } from '../../components/TimerDisplay';
import { UtilityShell } from '../../components/UtilityShell';
import { useCompletionAlert } from '../../hooks/useCompletionAlert';
import { useLavaCrossing } from '../../hooks/useLavaCrossing';
import { useWakeLock } from '../../hooks/useWakeLock';
import type { GameStation } from '../../types/content';
import { formatCountdown, formatSeconds } from '../../utils/time';

interface LavaCrossingToolProps {
  station: GameStation;
}

export function LavaCrossingTool({ station }: LavaCrossingToolProps) {
  const [opportunityCount, setOpportunityCount] = useState('6');
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const { armAlert, triggerAlert } = useCompletionAlert();
  const handleComplete = useCallback(() => triggerAlert(), [triggerAlert]);
  const lava = useLavaCrossing(
    `thrive-as-one:utility:${station.id}:lava-crossing:v1`,
    handleComplete,
  );
  useWakeLock(lava.isRunning);

  if (lava.state.mode === 'setup') {
    const validateSetup = (totalSeconds: number) => {
      const parsedCount = Number(opportunityCount);
      if (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > 99) {
        return 'Enter an opportunity count from 1 to 99.';
      }

      if (totalSeconds < parsedCount) {
        return 'Total time must allow at least one second per opportunity.';
      }

      return null;
    };

    return (
      <UtilityShell station={station} toolName="Opportunity Timer">
        <TimeSetupForm
          title="Set the opportunity pattern"
          description="The app will create balanced random times that add up exactly to the total."
          submitLabel="Start Session"
          validate={validateSetup}
          onSubmit={(totalSeconds) => lava.configure(totalSeconds, Number(opportunityCount))}
          extraFields={(
            <label className="opportunity-count-field">
              <span>Number of opportunities</span>
              <input
                inputMode="numeric"
                max="99"
                min="1"
                onChange={(event) => setOpportunityCount(event.target.value)}
                pattern="[0-9]*"
                required
                type="number"
                value={opportunityCount}
              />
            </label>
          )}
        />
      </UtilityShell>
    );
  }

  const currentOpportunity = lava.currentOpportunity;
  const isComplete = currentOpportunity?.status === 'complete';
  const handlePlay = () => {
    armAlert();
    lava.play();
  };

  const resetSetupButton = (
    <button className="reset-setup-button" onClick={() => setIsResetDialogOpen(true)} type="button">
      Reset Setup
    </button>
  );

  return (
    <UtilityShell station={station} toolName="Opportunity Timer" topAction={resetSetupButton}>
      <section className="lava-workspace">
        <div className="lava-session-summary">
          <span>Total: {formatSeconds(lava.state.totalSeconds)}</span>
          <span>{lava.state.opportunities.length} opportunities</span>
        </div>

        <section className="current-opportunity">
          <div className="opportunity-heading">
            <p>Current opportunity</p>
            <strong>{lava.state.currentIndex + 1} <small>of {lava.state.opportunities.length}</small></strong>
          </div>
          <TimerDisplay
            isComplete={isComplete}
            label={isComplete ? 'Opportunity complete' : 'Time remaining'}
            supportingText={isComplete ? 'Press Next when the course is ready.' : undefined}
            value={formatCountdown(lava.currentRemainingMilliseconds)}
          />
          <TimerControls
            canStart={Boolean(currentOpportunity && currentOpportunity.remainingMilliseconds > 0)}
            isRunning={lava.isRunning}
            onPause={lava.pause}
            onReset={lava.resetCurrent}
            onStart={handlePlay}
            startLabel={currentOpportunity?.status === 'paused' ? 'Resume' : 'Play'}
          />
          <nav className="opportunity-navigation" aria-label="Opportunity navigation">
            <button
              disabled={lava.state.currentIndex === 0}
              onClick={lava.previous}
              type="button"
            >
              ← Back
            </button>
            <button
              disabled={lava.state.currentIndex === lava.state.opportunities.length - 1}
              onClick={lava.next}
              type="button"
            >
              Next →
            </button>
          </nav>
        </section>

        <section className="opportunity-log" aria-labelledby="opportunity-log-title">
          <header>
            <p>Generated pattern</p>
            <h2 id="opportunity-log-title">Opportunity Log</h2>
          </header>
          <ol>
            {lava.state.opportunities.map((opportunity, index) => (
              <li
                className={index === lava.state.currentIndex ? 'is-current' : undefined}
                key={opportunity.id}
              >
                <span>Opportunity {opportunity.id}</span>
                <strong>{formatSeconds(opportunity.durationSeconds)}</strong>
                <small>{opportunity.status}</small>
              </li>
            ))}
          </ol>
          <footer>
            <span>Total allocated time</span>
            <strong>{formatSeconds(lava.state.totalSeconds)}</strong>
          </footer>
        </section>
      </section>

      <ConfirmDialog
        confirmLabel="Reset everything"
        isOpen={isResetDialogOpen}
        message="This clears the generated pattern and every opportunity timer on this phone."
        onCancel={() => setIsResetDialogOpen(false)}
        onConfirm={() => {
          setIsResetDialogOpen(false);
          lava.resetSetup();
        }}
        title="Return to setup?"
      />
    </UtilityShell>
  );
}
