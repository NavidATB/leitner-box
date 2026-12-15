import { useEffect, useRef, useState } from 'react';

/**
 * Countdown timer that stays accurate across tab switches by computing the
 * remaining time from an absolute end timestamp. The interval is always cleared
 * on cleanup, and the timer restarts whenever `resetKey` changes or on remount
 * (so a reload restarts the current card's timer from the beginning).
 */
export function useCountdown(
  totalSeconds: number,
  active: boolean,
  resetKey: string,
  onExpire: () => void,
): number {
  const [remaining, setRemaining] = useState(totalSeconds);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    if (!active) {
      setRemaining(totalSeconds);
      return;
    }

    const endsAt = Date.now() + totalSeconds * 1000;
    setRemaining(totalSeconds);

    let intervalId = 0;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        window.clearInterval(intervalId);
        onExpireRef.current();
      }
    };

    intervalId = window.setInterval(tick, 200);
    tick();

    return () => {
      window.clearInterval(intervalId);
    };
  }, [active, totalSeconds, resetKey]);

  return remaining;
}