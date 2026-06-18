import { Link } from 'react-router-dom';

interface FixedBackButtonProps {
  to?: string;
  label?: string;
}

export function FixedBackButton({ to = '/', label = 'Back' }: FixedBackButtonProps) {
  return (
    <Link className="fixed-back-button" to={to} aria-label={`${label} to home`}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
      <span>{label}</span>
    </Link>
  );
}
