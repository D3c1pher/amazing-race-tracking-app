import { useCallback, useEffect, useRef } from 'react';

interface AudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

export interface CompletionAlertControls {
  armAlert: () => void;
  triggerAlert: () => void;
}

export function useCompletionAlert(): CompletionAlertControls {
  const audioContextRef = useRef<AudioContext | null>(null);

  const armAlert = useCallback(() => {
    try {
      const AudioContextConstructor = window.AudioContext
        ?? (window as AudioWindow).webkitAudioContext;

      if (!AudioContextConstructor) {
        return;
      }

      audioContextRef.current ??= new AudioContextConstructor();
      if (audioContextRef.current.state === 'suspended') {
        void audioContextRef.current.resume();
      }
    } catch {
      // Visual completion feedback remains available if audio is blocked.
    }
  }, []);

  const triggerAlert = useCallback(() => {
    try {
      const audioContext = audioContextRef.current;
      if (audioContext) {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const startsAt = audioContext.currentTime;

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(660, startsAt);
        oscillator.frequency.setValueAtTime(880, startsAt + 0.18);
        gain.gain.setValueAtTime(0.0001, startsAt);
        gain.gain.exponentialRampToValueAtTime(0.3, startsAt + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startsAt + 0.5);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(startsAt);
        oscillator.stop(startsAt + 0.52);
      }
    } catch {
      // Visual completion feedback remains available if audio fails.
    }

    try {
      window.navigator.vibrate?.([180, 90, 260]);
    } catch {
      // Vibration support is optional.
    }
  }, []);

  useEffect(() => () => {
    if (audioContextRef.current) {
      void audioContextRef.current.close();
    }
  }, []);

  return { armAlert, triggerAlert };
}
