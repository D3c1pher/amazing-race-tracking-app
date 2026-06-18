interface TimerControlsProps {
  isRunning: boolean;
  canStart?: boolean;
  startLabel?: string;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function TimerControls({
  isRunning,
  canStart = true,
  startLabel = 'Play',
  onStart,
  onPause,
  onReset,
}: TimerControlsProps) {
  return (
    <div className="timer-controls" aria-label="Timer controls">
      {isRunning ? (
        <button className="tool-button tool-button--pause" onClick={onPause} type="button">
          <span aria-hidden="true">Ⅱ</span>
          Pause
        </button>
      ) : (
        <button
          className="tool-button tool-button--play"
          disabled={!canStart}
          onClick={onStart}
          type="button"
        >
          <span aria-hidden="true">▶</span>
          {startLabel}
        </button>
      )}
      <button className="tool-button tool-button--reset" onClick={onReset} type="button">
        <span aria-hidden="true">↻</span>
        Reset
      </button>
    </div>
  );
}
