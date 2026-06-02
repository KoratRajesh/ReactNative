import { useEffect, useRef } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { useVideoPlayer } from 'expo-video';

type UseAutoPlayVideoOptions = {
  loop?: boolean;
  muted?: boolean;
  retryIntervalMs?: number;
  maxRetries?: number;
};

export function useAutoPlayVideo(
  source: number,
  options: UseAutoPlayVideoOptions = {}
) {
  const {
    loop = true,
    muted = true,
    retryIntervalMs = 300,
    maxRetries = 20, // ~6 seconds
  } = options;

  const isFocused = useIsFocused();
  const retryCountRef = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const player = useVideoPlayer(source, (p) => {
    p.loop = loop;
    p.muted = muted;
  });

  useEffect(() => {
    if (!player) return;

    // ---- START / RETRY PLAY ----
    if (isFocused) {
      retryCountRef.current = 0;

      intervalRef.current = setInterval(() => {
        if (!isFocused) return;

        try {
          player.play();
        } catch {
          //
        }

        retryCountRef.current += 1;

        if (retryCountRef.current >= maxRetries) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
        }
      }, retryIntervalMs);
    }

    // ---- CLEANUP ----
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      try {
        player.pause();
      } catch {
        //
      }
    };
  }, [isFocused, player, retryIntervalMs, maxRetries]);

  return player;
}
