import { useEffect, useRef } from 'react';
import { useNavigationState } from '@react-navigation/native';
// import mixpanel from '../mixpanelClient'; // your Mixpanel setup

export function useSlowFrameLogger(
  threshold = 3,
  sampleRate = 5000,
  routeName?: string
) {
  // Use provided routeName or fallback to 'unknown'
  const currentRouteName = routeName || 'unknown';
  const slowFrameCount = useRef(0);
  const last = useRef(performance.now());
  const rafId = useRef<number | undefined>(undefined);

  useEffect(() => {
    const loop = () => {
      const now = performance.now();
      const delta = now - last.current;

      if (delta > threshold) {
        slowFrameCount.current += 1;
      }

      last.current = now;
      rafId.current = requestAnimationFrame(loop);
    };

    rafId.current = requestAnimationFrame(loop);

    const interval = setInterval(() => {
      if (slowFrameCount.current > 0) {
        // send aggregated stat instead of spamming Mixpanel
        console.log(
          `⚠️ >>frames ${slowFrameCount.current} slow frames on ${currentRouteName}`
        );

        // Example Mixpanel event
        // mixpanel.track("Slow Frames", {
        //   screen: currentRouteName,
        //   slowFrames: slowFrameCount.current,
        //   threshold,
        // });

        slowFrameCount.current = 0;
      }
    }, sampleRate);

    return () => {
      cancelAnimationFrame(rafId.current!);
      clearInterval(interval);
    };
  }, [currentRouteName, threshold, sampleRate]);
}

// Hook for components that are inside a navigator
export function useSlowFrameLoggerWithNavigation(
  threshold = 3,
  sampleRate = 5000
) {
  const routeName = useNavigationState(
    (state) => state?.routes?.[state?.index]?.name || 'unknown'
  );

  return useSlowFrameLogger(threshold, sampleRate, routeName);
}
