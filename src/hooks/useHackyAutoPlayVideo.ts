import { useEffect, useRef, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { useVideoPlayer } from 'expo-video';

export function useHackyAutoPlayVideo(source: number) {
  const isFocused = useIsFocused();
  const [renderVideo, setRenderVideo] = useState(false);
  const mountedRef = useRef(true);
  const retryRef = useRef(0);

  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isFocused) {
      setRenderVideo(false);
      retryRef.current = 0;
      return;
    }

    // 🔥 HARD RESET
    setRenderVideo(false);

    const id = setTimeout(() => {
      if (!mountedRef.current) return;

      setRenderVideo(true);

      // second frame → surface is guaranteed
      requestAnimationFrame(() => {
        try {
          player.play();
        } catch {
          //
        }
      });
    }, 120); // 80–150ms sweet spot for Fabric

    return () => clearTimeout(id);
  }, [isFocused, player]);

  return { player, renderVideo };
}
