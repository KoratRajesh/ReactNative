import { useEffect, useRef, useState } from 'react';
// import { useIsFocused } from '@react-navigation/native';
import { useVideoPlayer } from 'expo-video';

type Options = {
  loop?: boolean;
  muted?: boolean;
};

export function useDeferredVideoPlayer(source: number, options: Options = {}) {
  const { loop = true, muted = true } = options;
  // const isFocused = useIsFocused();

  const [shouldRender, setShouldRender] = useState(false);
  const rafRef = useRef<number | null>(null);

  const player = useVideoPlayer(source, (p) => {
    p.loop = loop;
    p.muted = muted;
  });

  // Focus → render video AFTER one frame
  useEffect(() => {
    // console.log('=====>>>> ', isFocused);
    // if (isFocused) {
    rafRef.current = requestAnimationFrame(() => {
      setShouldRender(true);
      try {
        player.play();
        setTimeout(() => {
          if (player) {
            console.log('=====>>>> call hua');
            player.play();
          }
        }, 5000);
      } catch {
        //
      }
    });
    // } else {
    //   setShouldRender(false);
    //   try {
    //     player.pause();
    //   } catch {
    //     //
    //   }
    // }

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [player]);

  return {
    player,
    shouldRender,
  };
}
