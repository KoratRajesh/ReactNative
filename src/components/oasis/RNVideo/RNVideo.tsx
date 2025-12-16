import { useIsFocused } from '@react-navigation/native';
import { VideoView, useVideoPlayer } from 'expo-video';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react';

import AnimatedLottieView from 'lottie-react-native';
import { View } from 'react-native';
import Show from '../Show';
import { Props, RNVideoRef } from './types';

const RNVideo = forwardRef<RNVideoRef, Props>(
  (
    {
      videoStyles,
      muted = false,
      paused = false,
      source,
      repeat = false,
      contentFit = 'contain',
      onLoad,
      onLoadStart,
      onProgress,
    },
    ref
  ) => {
    const isFocused = useIsFocused();
    const [isMuted, setIsMuted] = useState(muted);
    const [isPaused, setIsPaused] = useState(paused);
    const [loading, setLoading] = useState(false);

    const player = useVideoPlayer(source, (player) => {
      player.muted = isMuted;
      player.loop = repeat;

      if (onLoadStart) {
        setLoading(true);
        onLoadStart();
      }

      player.addListener('statusChange', (status) => {
        if (status.status === 'readyToPlay') {
          setLoading(false);
          if (onLoad) {
            onLoad();
          }
        }
      });

      if (onProgress) {
        player.addListener('timeUpdate', ({ currentTime }) => {
          onProgress({ currentTime });
        });
      }
    });

    const onMute = useCallback(() => {
      setIsMuted(!isMuted);
      player.muted = !isMuted;
    }, [isMuted, player]);

    const onPlay = useCallback(() => {
      setIsPaused(false);
      player.play();
    }, [player]);

    const onPause = useCallback(() => {
      setIsPaused(true);
      player.pause();
    }, [player]);

    useEffect(() => {
      setIsMuted(muted);
      player.muted = muted;
    }, [muted, player]);

    useEffect(() => {
      if (isPaused || !isFocused) {
        player.pause();
      } else {
        player.play();
      }
    }, [isPaused, isFocused, player]);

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
      <>
        <Show when={loading}>
          <View style={{ position: 'absolute', top: '40%', left: '40%' }}>
            <AnimatedLottieView
              autoPlay
              cacheComposition
              loop
              source={require('@lottie/common/loader.json')}
              style={{
                height: 80,
                width: 80,
                alignSelf: 'center',
              }}
            />
          </View>
        </Show>
        <VideoView
          contentFit={contentFit}
          nativeControls={false}
          player={player}
          style={videoStyles}
        />
      </>
    );
  }
);

export default RNVideo;
