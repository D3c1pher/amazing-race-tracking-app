import { useState, type FormEvent, type ReactNode } from 'react';
import { MAX_TIMER_MINUTES, toTotalSeconds } from '../utils/time';

interface TimeSetupFormProps {
  title: string;
  description: string;
  submitLabel: string;
  onSubmit: (totalSeconds: number) => void;
  extraFields?: ReactNode;
  validate?: (totalSeconds: number) => string | null;
}

export function TimeSetupForm({
  title,
  description,
  submitLabel,
  onSubmit,
  extraFields,
  validate,
}: TimeSetupFormProps) {
  const [minutes, setMinutes] = useState('1');
  const [seconds, setSeconds] = useState('0');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedMinutes = Number(minutes);
    const parsedSeconds = Number(seconds);

    if (
      !Number.isInteger(parsedMinutes)
      || !Number.isInteger(parsedSeconds)
      || parsedMinutes < 0
      || parsedMinutes > MAX_TIMER_MINUTES
      || parsedSeconds < 0
      || parsedSeconds > 59
    ) {
      setError(`Enter 0–${MAX_TIMER_MINUTES} minutes and 0–59 seconds.`);
      return;
    }

    const totalSeconds = toTotalSeconds(parsedMinutes, parsedSeconds);
    if (totalSeconds < 1) {
      setError('Set a total time of at least one second.');
      return;
    }

    const validationError = validate?.(totalSeconds) ?? null;
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    onSubmit(totalSeconds);
  };

  return (
    <form className="tool-setup-card" onSubmit={handleSubmit}>
      <header>
        <p>Coordinator setup</p>
        <h2>{title}</h2>
        <span>{description}</span>
      </header>

      <fieldset className="time-fields">
        <legend>Total time</legend>
        <label>
          <span>Minutes</span>
          <input
            inputMode="numeric"
            max={MAX_TIMER_MINUTES}
            min="0"
            onChange={(event) => setMinutes(event.target.value)}
            pattern="[0-9]*"
            required
            type="number"
            value={minutes}
          />
        </label>
        <b aria-hidden="true">:</b>
        <label>
          <span>Seconds</span>
          <input
            inputMode="numeric"
            max="59"
            min="0"
            onChange={(event) => setSeconds(event.target.value)}
            pattern="[0-9]*"
            required
            type="number"
            value={seconds}
          />
        </label>
      </fieldset>

      {extraFields}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="setup-submit" type="submit">{submitLabel}</button>
    </form>
  );
}
