import { createAudioPlayer, AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef } from 'react';
export function useSound({ enabled = true }: { enabled: boolean }) {
  const playerRef = useRef<AudioPlayer | null>(null);
  const currentSourceRef = useRef<number | null>(null);
  const isPlayingRef = useRef(false);
  const isMountedRef = useRef(false);

  const play = useCallback(
    async (source: number) => {
      if (!enabled || !isMountedRef.current) {
        return;
      }
      // If the same source is already playing, don't restart it
      if (
        playerRef.current &&
        currentSourceRef.current === source &&
        isPlayingRef.current
      ) {
        return;
      }

      if (playerRef.current) {
        playerRef.current.pause();
        playerRef.current.remove();
        playerRef.current = null;
      }

      const player = createAudioPlayer(source);
      playerRef.current = player;
      currentSourceRef.current = source;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      isPlayingRef.current = true;
      player.play();

      // Reset when playback finishes
      const subscription = player.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish) {
          isPlayingRef.current = false;
          currentSourceRef.current = null;
          subscription.remove();
        }
      });
    },
    [enabled]
  );

  const stop = useCallback(async () => {
    if (playerRef.current) {
      playerRef.current.pause();
      isPlayingRef.current = false;
      currentSourceRef.current = null;
    }
  }, []);

  const unload = useCallback(async () => {
    if (playerRef.current) {
      playerRef.current.remove();
      playerRef.current = null;
      isPlayingRef.current = false;
      currentSourceRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      setTimeout(() => {
        unload();
      }, 1000);
    };
  }, [unload]);

  return { play, stop, unload };
}
