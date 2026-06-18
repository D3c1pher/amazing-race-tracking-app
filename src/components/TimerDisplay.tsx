interface TimerDisplayProps {
  value: string;
  label: string;
  isComplete?: boolean;
  supportingText?: string;
}

export function TimerDisplay({
  value,
  label,
  isComplete = false,
  supportingText,
}: TimerDisplayProps) {
  return (
    <section className={`timer-display${isComplete ? ' is-complete' : ''}`}>
      <p>{label}</p>
      <output aria-label={`${label}: ${value}`}>{value}</output>
      {supportingText && <span>{supportingText}</span>}
    </section>
  );
}
