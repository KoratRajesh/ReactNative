import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import Video from 'react-native-video';

import { Props, RNVideoRef } from './types';

const RNVideo = forwardRef<RNVideoRef, Props>(
  (
    {
      videoStyles,
      muted = false,
      paused = false,
      playInBackground = false,
      ...props
    },
    ref
  ) => {
    const isFocused = useIsFocused();
    const [isMuted, setIsMuted] = useState(muted);
    const [isPaused, setIsPaused] = useState(paused);
    const onAudioBecomingNoisy = () => {
      setIsPaused(true);
    };

    const onMute = useCallback(() => {
      setIsMuted(!isMuted);
    }, [isMuted]);

    const onPlay = useCallback(() => {
      setIsPaused(false);
    }, []);

    const onPause = useCallback(() => {
      setIsPaused(true);
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        onMute,
        onPlay,
        onPause,
      }),
      [onMute, onPause, onPlay]
    );
    return (
      <Video
        {...props}
        muted={isMuted}
        paused={isPaused || !isFocused}
        playInBackground={playInBackground}
        style={videoStyles}
        bufferConfig={{
          minBufferMs: 2500,
          maxBufferMs: 3000, // default is 50 segundos, 3 seconds
          bufferForPlaybackMs: 2500,
          bufferForPlaybackAfterRebufferMs: 2500,
        }}
        onAudioBecomingNoisy={onAudioBecomingNoisy}
      />
    );
  }
);

export default RNVideo;
