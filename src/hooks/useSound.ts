import { useState, useEffect, useCallback } from 'react';
import { soundEngine } from '../utils/soundEngine';

export function useSound() {
  const [soundEnabled, setSoundEnabledState] = useState(() => soundEngine.isEnabled());

  useEffect(() => {
    return soundEngine.subscribe((enabled) => {
      setSoundEnabledState(enabled);
    });
  }, []);

  const toggleSound = useCallback(() => {
    const next = soundEngine.toggle();
    setSoundEnabledState(next);
    if (next) {
      soundEngine.playTaskDone();
    }
    return next;
  }, []);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    soundEngine.setEnabled(enabled);
    setSoundEnabledState(enabled);
  }, []);

  return {
    soundEnabled,
    toggleSound,
    setSoundEnabled,
    playTaskDone: useCallback(() => soundEngine.playTaskDone(), []),
    playStreak: useCallback(() => soundEngine.playStreak(), []),
    playLevelUp: useCallback(() => soundEngine.playLevelUp(), []),
    playZenChime: useCallback(() => soundEngine.playZenChime(), []),
    playClick: useCallback(() => soundEngine.playClick(), []),
  };
}
