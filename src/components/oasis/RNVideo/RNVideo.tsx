import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react';
import { useIsFocused } from '@react-navigation/native';
// import Video from 'react-native-video';

import { Props, RNVideoRef } from './types';
import Show from '../Show';
import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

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
    const [loading, setLoading] = useState(false);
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

    useEffect(() => {
      setIsMuted(muted);
      // setIsPaused(paused);
    }, [muted, paused]);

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
        {/* <Video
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
          onLoad={() => setLoading(false)}
          onLoadStart={() => setLoading(true)}
        /> */}
        {null}
      </>
    );
  }
);

export default RNVideo;
