import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
export function useSound() {
  const soundRef = useRef<Audio.Sound | null>(null);

  const play = async (source: number) => {
    if (soundRef.current) {
      await soundRef.current.stopAsync();
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }

    const { sound } = await Audio.Sound.createAsync(source);
    soundRef.current = sound;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await sound.playAsync();
  };

  const stop = async () => {
    if (soundRef.current) {
      await soundRef.current.stopAsync();
    }
  };

  const unload = async () => {
    if (soundRef.current) {
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      unload();
    };
  }, []);

  return { play, stop, unload };
}
