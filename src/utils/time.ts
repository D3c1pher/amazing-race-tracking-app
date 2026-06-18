export const SECOND_IN_MILLISECONDS = 1_000;
export const MINUTE_IN_SECONDS = 60;
export const MAX_TIMER_MINUTES = 99;
export const MAX_TIMER_SECONDS = MAX_TIMER_MINUTES * MINUTE_IN_SECONDS + 59;

export function clampToZero(value: number): number {
  return Math.max(0, value);
}

export function getRemainingMilliseconds(
  remainingMilliseconds: number,
  startedAtMilliseconds: number | null,
  nowMilliseconds: number,
): number {
  if (startedAtMilliseconds === null) {
    return clampToZero(remainingMilliseconds);
  }

  return clampToZero(remainingMilliseconds - (nowMilliseconds - startedAtMilliseconds));
}

export function getElapsedMilliseconds(
  elapsedMilliseconds: number,
  startedAtMilliseconds: number | null,
  nowMilliseconds: number,
): number {
  if (startedAtMilliseconds === null) {
    return Math.max(0, elapsedMilliseconds);
  }

  return Math.max(0, elapsedMilliseconds + (nowMilliseconds - startedAtMilliseconds));
}

export function formatStopwatch(milliseconds: number): string {
  const safeMilliseconds = Math.max(0, Math.floor(milliseconds));
  const hours = Math.floor(safeMilliseconds / 3_600_000);
  const minutes = Math.floor((safeMilliseconds % 3_600_000) / 60_000);
  const seconds = Math.floor((safeMilliseconds % 60_000) / 1_000);
  const centiseconds = Math.floor((safeMilliseconds % 1_000) / 10);

  return [hours, minutes, seconds]
    .map((value) => value.toString().padStart(2, '0'))
    .join(':') + `.${centiseconds.toString().padStart(2, '0')}`;
}

export function formatCountdown(milliseconds: number): string {
  const safeMilliseconds = Math.max(0, milliseconds);
  const totalSeconds = Math.ceil(safeMilliseconds / SECOND_IN_MILLISECONDS);
  const minutes = Math.floor(totalSeconds / MINUTE_IN_SECONDS);
  const seconds = totalSeconds % MINUTE_IN_SECONDS;

  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export function formatSeconds(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / MINUTE_IN_SECONDS);
  const seconds = totalSeconds % MINUTE_IN_SECONDS;

  return minutes > 0
    ? `${minutes}m ${seconds.toString().padStart(2, '0')}s`
    : `${seconds}s`;
}

export function toTotalSeconds(minutes: number, seconds: number): number {
  return minutes * MINUTE_IN_SECONDS + seconds;
}
