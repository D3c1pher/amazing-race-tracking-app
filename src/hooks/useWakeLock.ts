import { useEffect, useRef } from 'react';

export function useWakeLock(isActive: boolean): void {
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const releaseWakeLock = async () => {
      const wakeLock = wakeLockRef.current;
      wakeLockRef.current = null;
      if (wakeLock) {
        await wakeLock.release().catch(() => undefined);
      }
    };

    const requestWakeLock = async () => {
      if (!isActive || !('wakeLock' in window.navigator) || document.visibilityState !== 'visible') {
        return;
      }

      try {
        const wakeLock = await window.navigator.wakeLock.request('screen');
        if (isCancelled) {
          await wakeLock.release();
          return;
        }

        wakeLockRef.current = wakeLock;
        wakeLock.addEventListener('release', () => {
          wakeLockRef.current = null;
        });
      } catch {
        // Timing remains functional when Wake Lock is unavailable or denied.
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void requestWakeLock();
      }
    };

    if (isActive) {
      void requestWakeLock();
      document.addEventListener('visibilitychange', handleVisibilityChange);
    } else {
      void releaseWakeLock();
    }

    return () => {
      isCancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void releaseWakeLock();
    };
  }, [isActive]);
}
