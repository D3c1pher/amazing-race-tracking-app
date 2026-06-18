import { useMemo, useState, type FormEvent } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { UtilityShell } from '../../components/UtilityShell';
import { useAgniKai } from '../../hooks/useAgniKai';
import type { AgniKaiSetup, FireMasterAction } from '../../types/agniKai';
import type { GameStation } from '../../types/content';
import {
  DEFAULT_AGNI_KAI_SETUP,
  MAX_REVEALED_MOVES,
  calculateFireMasterHealth,
  getCurrentFireMasterAction,
  getCurrentPattern,
  validateAgniKaiSetup,
} from '../../utils/agniKaiState';

interface AgniKaiToolProps {
  station: GameStation;
}

const actionDescriptions: Record<FireMasterAction, string> = {
  Strike: 'Defeat active challengers who do not Guard.',
  Guard: 'Block incoming challenger damage this turn.',
  Charge: 'Prepare Lightning for the next turn.',
  Lightning: 'Defeat active challengers unless at least two Guard.',
  Recover: 'Restore health manually with the +1 control.',
};

export function AgniKaiTool({ station }: AgniKaiToolProps) {
  const agniKai = useAgniKai(`thrive-as-one:utility:${station.id}:agni-kai:v1`);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);

  if (agniKai.state.mode === 'setup') {
    return <AgniKaiSetupForm station={station} onStart={agniKai.startGame} />;
  }

  const state = agniKai.state;
  const pattern = getCurrentPattern(state);
  const currentAction = getCurrentFireMasterAction(state);
  const resetButton = (
    <button className="reset-setup-button" onClick={() => setIsResetDialogOpen(true)} type="button">
      Reset Game
    </button>
  );

  return (
    <UtilityShell station={station} toolName="Fire Master Dashboard" topAction={resetButton}>
      <section className="agni-dashboard">
        <div className="agni-status-grid">
          <section className="health-counter" aria-labelledby="health-counter-title">
            <p id="health-counter-title">Fire Master Health</p>
            <div>
              <button
                aria-label="Decrease Fire Master health by one"
                disabled={state.currentHealth === 0}
                onClick={agniKai.decreaseHealth}
                type="button"
              >
                −1
              </button>
              <output aria-label={`Fire Master health: ${state.currentHealth} of ${state.maximumHealth}`}>
                <strong>{state.currentHealth}</strong>
                <small>/ {state.maximumHealth}</small>
              </output>
              <button
                aria-label="Increase Fire Master health by one"
                disabled={state.currentHealth === state.maximumHealth}
                onClick={agniKai.increaseHealth}
                type="button"
              >
                +1
              </button>
            </div>
          </section>

          <section className="turn-counter" aria-labelledby="turn-counter-title">
            <p id="turn-counter-title">Current Turn</p>
            <strong>{state.turn}</strong>
            <div>
              <button
                disabled={!state.undoSnapshot}
                onClick={agniKai.undoTurn}
                type="button"
              >
                Undo Turn
              </button>
              <button className="is-primary" onClick={agniKai.nextTurn} type="button">
                Next Turn →
              </button>
            </div>
          </section>
        </div>

        <section className={`fire-master-action fire-master-action--${currentAction.toLowerCase()}`}>
          <header>
            <p>Pattern: <strong>{pattern.name}</strong></p>
            <span>{state.currentActionIndex + 1}/{pattern.moves.length}</span>
          </header>
          <div>
            <span>Fire Master Action</span>
            <h2>{currentAction}</h2>
            <p>{actionDescriptions[currentAction]}</p>
          </div>
        </section>

        <section className="read-panel" aria-labelledby="read-panel-title">
          <header>
            <div>
              <p>Challenger Read</p>
              <h2 id="read-panel-title">Revealed Actions</h2>
            </div>
            <span>{state.revealedMoves.length}/{MAX_REVEALED_MOVES}</span>
          </header>

          <div className="revealed-moves">
            {state.revealedMoves.length === 0 ? (
              <p className="revealed-moves__empty">No future actions revealed.</p>
            ) : (
              state.revealedMoves.map((move, index) => (
                <article key={`${move.patternId}-${move.actionIndex}`}>
                  <span>Next {index + 1}</span>
                  <strong>{move.action}</strong>
                  <small>{move.patternName} · {move.actionIndex + 1}/5</small>
                </article>
              ))
            )}
          </div>

          <button
            className="read-action-button"
            disabled={state.revealedMoves.length >= MAX_REVEALED_MOVES}
            onClick={agniKai.readNextAction}
            type="button"
          >
            {state.revealedMoves.length >= MAX_REVEALED_MOVES
              ? 'Read limit reached'
              : 'Read Next Action'}
          </button>
        </section>
      </section>

      <ConfirmDialog
        confirmLabel="Reset game"
        isOpen={isResetDialogOpen}
        message="This clears health, turn, pattern, and Read progress on this phone and returns to setup."
        onCancel={() => setIsResetDialogOpen(false)}
        onConfirm={() => {
          setIsResetDialogOpen(false);
          agniKai.resetGame();
        }}
        title="Return to setup?"
      />
    </UtilityShell>
  );
}

interface AgniKaiSetupFormProps {
  station: GameStation;
  onStart: (setup: AgniKaiSetup) => void;
}

function AgniKaiSetupForm({ station, onStart }: AgniKaiSetupFormProps) {
  const [challengerCount, setChallengerCount] = useState(
    DEFAULT_AGNI_KAI_SETUP.challengerCount.toString(),
  );
  const [challengerHealth, setChallengerHealth] = useState(
    DEFAULT_AGNI_KAI_SETUP.challengerHealth.toString(),
  );
  const [healthMultiplier, setHealthMultiplier] = useState(
    DEFAULT_AGNI_KAI_SETUP.fireMasterHealthMultiplier.toString(),
  );
  const [additionalBonus, setAdditionalBonus] = useState(
    DEFAULT_AGNI_KAI_SETUP.additionalHealthBonus.toString(),
  );
  const [error, setError] = useState<string | null>(null);

  const setup = useMemo<AgniKaiSetup>(() => ({
    challengerCount: Number(challengerCount),
    challengerHealth: Number(challengerHealth),
    fireMasterHealthMultiplier: Number(healthMultiplier),
    additionalHealthBonus: Number(additionalBonus),
  }), [additionalBonus, challengerCount, challengerHealth, healthMultiplier]);
  const previewHealth = validateAgniKaiSetup(setup) === null
    ? calculateFireMasterHealth(setup)
    : null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateAgniKaiSetup(setup);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    onStart(setup);
  };

  return (
    <UtilityShell station={station} toolName="Fire Master Dashboard">
      <form className="tool-setup-card agni-setup" onSubmit={handleSubmit}>
        <header>
          <p>Fire Master setup</p>
          <h2>Prepare the Agni Kai</h2>
          <span>Configure the challengers to calculate the Fire Master’s starting health.</span>
        </header>

        <div className="agni-setup-fields">
          <AgniNumberField
            label="Number of Challengers"
            minimum={1}
            onChange={setChallengerCount}
            value={challengerCount}
          />
          <AgniNumberField
            label="Health of Each Challenger"
            minimum={1}
            onChange={setChallengerHealth}
            value={challengerHealth}
          />
          <AgniNumberField
            label="Fire Master Health Multiplier"
            minimum={1}
            onChange={setHealthMultiplier}
            value={healthMultiplier}
          />
          <AgniNumberField
            label="Additional Health Bonus"
            minimum={0}
            onChange={setAdditionalBonus}
            value={additionalBonus}
          />
        </div>

        <section className="health-formula-preview" aria-live="polite">
          <span>Calculated Fire Master Health</span>
          <strong>{previewHealth ?? '—'}</strong>
          <small>({challengerCount || 0} × {challengerHealth || 0}) × {healthMultiplier || 0} + {additionalBonus || 0}</small>
        </section>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="setup-submit" type="submit">Start Agni Kai</button>
      </form>
    </UtilityShell>
  );
}

interface AgniNumberFieldProps {
  label: string;
  minimum: number;
  value: string;
  onChange: (value: string) => void;
}

function AgniNumberField({ label, minimum, value, onChange }: AgniNumberFieldProps) {
  return (
    <label>
      <span>{label}</span>
      <input
        inputMode="numeric"
        min={minimum}
        onChange={(event) => onChange(event.target.value)}
        pattern="[0-9]*"
        required
        type="number"
        value={value}
      />
    </label>
  );
}
