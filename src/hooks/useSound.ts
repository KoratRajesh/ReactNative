import { useCallback, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Video } from 'react-native-video';
import React from 'react';

const hiddenStyle = StyleSheet.create({
  player: { height: 0, position: 'absolute', width: 0 },
});

export function useSound({ enabled = true }: { enabled: boolean }) {
  const [audioSource, setAudioSource] = useState<number | null>(null);
  const [paused, setPaused] = useState(true);

  const play = useCallback(
    async (source: number) => {
      if (!enabled) return;
      setAudioSource(source);
      setPaused(false);
    },
    [enabled]
  );

  const stop = useCallback(async () => {
    setPaused(true);
  }, []);

  const unload = useCallback(async () => {
    setPaused(true);
    setAudioSource(null);
  }, []);

  // Rendered by the caller as {SoundPlayer} anywhere in the JSX tree.
  // key=audioSource forces a remount when the source changes so the new
  // sound always starts from the beginning.
  // disableAudioSessionManagement prevents react-native-video from
  // overriding the PlayAndRecord session that Daily WebRTC configures.
  const SoundPlayer = useMemo(
    () =>
      audioSource != null
        ? React.createElement(Video, {
            key: audioSource,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            source: audioSource as any,
            paused,
            ignoreSilentSwitch: 'ignore' as const,
            mixWithOthers: 'mix' as const,
            disableAudioSessionManagement: true,
            style: hiddenStyle.player,
            onEnd: () => setPaused(true),
          })
        : null,
    [audioSource, paused]
  );

  return { play, stop, unload, SoundPlayer };
}
