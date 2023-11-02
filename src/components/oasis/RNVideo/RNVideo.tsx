import Video, { OnBufferData } from 'react-native-video';
import { Props, RNVideoRef } from './types';
import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { Show } from '@components';
import { ActivityIndicator, View } from 'react-native';
import styles from './styles';

const RNVideo = forwardRef<RNVideoRef, Props>(
  (
    {
      videoStyles,
      muted = false,
      paused = false,
      playInBackground = false,
      loaderSize = 'large',
      onBuffer,
      onVideoLoadStart,
      onReadyForDisplay,
      ...props
    },
    ref
  ) => {
    const isFocused = useIsFocused();
    const [isMuted, setIsMuted] = useState(muted);
    const [isPaused, setIsPaused] = useState(paused);
    const [isLoading, setIsLoading] = useState(false);

    const _onVideoLoadStart = () => {
      console.log('onVideoLoadStart');
      setIsLoading(true);
      if (onVideoLoadStart) {
        onVideoLoadStart();
      }
    };
    const onVideoBuffer = (param: OnBufferData) => {
      setIsLoading(param.isBuffering);
      if (onBuffer) {
        onBuffer(param);
      }
    };
    const _onReadyForDisplay = () => {
      setIsLoading(false);
      if (onReadyForDisplay) {
        onReadyForDisplay();
      }
    };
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
      <Show
        when={!isLoading}
        fallback={
          <View style={styles.loaderWrapper}>
            <ActivityIndicator size={loaderSize} />
          </View>
        }
      >
        <Video
          {...props}
          muted={isMuted}
          paused={isPaused || !isFocused}
          playInBackground={playInBackground}
          style={videoStyles}
          onAudioBecomingNoisy={onAudioBecomingNoisy}
          onBuffer={onVideoBuffer}
          onReadyForDisplay={_onReadyForDisplay}
          onVideoLoadStart={_onVideoLoadStart}
        />
      </Show>
    );
  }
);

export default RNVideo;
