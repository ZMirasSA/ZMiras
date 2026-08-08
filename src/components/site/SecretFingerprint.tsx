import { useRef, useState } from 'react';
import { Fingerprint } from 'lucide-react';

interface Props {
  onUnlock: () => void;
}

/**
 * Secret fingerprint access: requires exactly 3 consecutive clicks
 * within a 1.5s window to trigger the unlock callback.
 * Rendered subtly in the footer, away from floating action buttons.
 */
export function SecretFingerprint({ onUnlock }: Props) {
  const clicksRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const [pulse, setPulse] = useState(false);

  const handleClick = () => {
    clicksRef.current += 1;
    setPulse(true);
    setTimeout(() => setPulse(false), 300);

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      clicksRef.current = 0;
    }, 1500);

    if (clicksRef.current >= 3) {
      clicksRef.current = 0;
      if (timerRef.current) window.clearTimeout(timerRef.current);
      onUnlock();
    }
  };

  return (
    <button
      onClick={handleClick}
      aria-label="."
      tabIndex={-1}
      className={`grid h-6 w-6 place-items-center rounded-full text-slate-300 transition-all duration-300 hover:text-slate-500 ${pulse ? 'scale-125' : ''}`}
    >
      <Fingerprint className="h-3.5 w-3.5" />
    </button>
  );
}
