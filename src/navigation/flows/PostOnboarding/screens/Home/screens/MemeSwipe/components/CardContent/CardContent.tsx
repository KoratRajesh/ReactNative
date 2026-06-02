import { Show } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useVideoPlayQuery } from '@hooks';
import { useIsFocused } from '@react-navigation/native';
import { useVideoPlayer, VideoPlayer, VideoView } from 'expo-video';
import AnimatedLottieView from 'lottie-react-native';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, View } from 'react-native';
import styles from './styles';
import type { Props } from './types';

const CardContent = forwardRef<VideoPlayer, Props>(
  (
    {
      contentUrl,
      isMuted = false,
      isVideo,
      shouldPlayVideo,
      setTotalPlayBackTime,
      isFirst = true,
      thumbnailUrl,
    },
    videoRef
  ) => {
    const { data: playVideo } = useVideoPlayQuery({
      select: (data) => data.playVideo,
      notifyOnChangeProps: ['data'],
    });
    const [loading, setLoading] = useState(false);

    const pd = useRef(0);
    const isFocused = useIsFocused();

    const appState = useRef(AppState.currentState);
    const readyRef = useRef(false);
    useEffect(() => {
      const sub = AppState.addEventListener('change', (state) => {
        appState.current = state;
      });
      return () => sub.remove();
    }, []);
    const videoSource = useMemo(() => ({ uri: contentUrl }), [contentUrl]);

    // Initialize Video Player (Lazy Load: only if isFirst is true) : strictly control the player existence based on isFirst
    const shouldInitializePlayer = isVideo && isFirst;
    const player = useVideoPlayer(
      shouldInitializePlayer ? videoSource : null,
      (player) => {
        player.loop = true;
        player.muted = isMuted;
      }
    );

    // Expose player ref
    useImperativeHandle(videoRef, () => player, [player]);
    // Handle Loading State
    useEffect(() => {
      if (!player) return;
      setLoading(true);
      const statusSub = player.addListener('statusChange', ({ status }) => {
        if (status === 'readyToPlay') {
          setLoading(false);
          readyRef.current = true;
        }
      });
      return () => {
        statusSub.remove();
        readyRef.current = false;
      };
    }, [player]);

    // Strict cleanup: Ensure player stops when component unmounts or player instance changes (e.g. becomes null)
    useEffect(() => {
      return () => {
        if (player) {
          try {
            player.pause();
          } catch (error) {
            // Ignore error on cleanup
          }
        }
      };
    }, [player]);

    // Playback Logic
    const isPaused = !isFocused || !playVideo || !shouldPlayVideo || !isFirst;

    useEffect(() => {
      if (!player) return;
      const playIfReady = () => {
        if (!isPaused && isFocused && appState.current === 'active') {
          try {
            if (player.status === 'readyToPlay') {
              player.play();
            }
          } catch (error) {
            console.warn('CardContent play error:', error);
          }
        }
      };

      playIfReady();

      const statusSub = player.addListener('statusChange', ({ status }) => {
        if (status === 'readyToPlay') {
          playIfReady();
        }
      });

      return () => {
        statusSub.remove();
      };
    }, [player, isPaused, isFocused]);

    // Pause when needed
    useEffect(() => {
      if (!player) return;

      if (isPaused || !isFocused || appState.current !== 'active') {
        try {
          // Force pause without readyRef check to ensure we stop playback
          player.pause();
        } catch (error) {
          console.warn('CardContent pause error:', error);
        }
      }
    }, [player, isPaused, isFocused]);

    // Progress updates for analytics
    useEffect(() => {
      if (!player) return;

      // Set interval for updates (100ms)
      try {
        player.timeUpdateEventInterval = 0.1;
      } catch (error) {
        console.warn('Set timeUpdateEventInterval failed', error);
      }

      const timeSub = player.addListener('timeUpdate', ({ currentTime }) => {
        if (currentTime > 0) {
          pd.current += 100;
          setTotalPlayBackTime(pd.current / 1000);
        }
      });

      return () => {
        timeSub.remove();
      };
    }, [player, setTotalPlayBackTime]);

    // Sync Muted State
    useEffect(() => {
      if (player) {
        try {
          player.muted = isMuted ?? false;
        } catch (error) {
          console.warn('Set muted failed', error);
        }
      }
    }, [player, isMuted]);

    const renderedContent = (() => {
      if (isVideo) {
        if (shouldInitializePlayer) {
          return (
            <VideoView
              key={isFocused ? 'focused' : 'blurred'}
              contentFit="contain"
              nativeControls={false}
              player={player}
              style={styles.media}
            />
          );
        }
        // Fallback for video when not first: Thumbnail
        return (
          <FastImage
            resizeMode="contain"
            source={{ uri: thumbnailUrl || contentUrl }}
            style={styles.media}
          />
        );
      }

      // Is Image
      return (
        <FastImage
          resizeMode="contain"
          source={{ uri: contentUrl }}
          style={styles.media}
          onLoad={() => setLoading(false)}
          onLoadStart={() => setLoading(true)}
        />
      );
    })();

    return (
      <View style={styles.wrapper}>
        <Show when={loading}>
          <View style={styles.loaderWrapper}>
            <AnimatedLottieView
              autoPlay
              cacheComposition
              loop
              source={require('@lottie/common/loader.json')}
              style={styles.lottie}
            />
          </View>
        </Show>
        <View style={{ flex: 1, opacity: isFirst ? 1 : 1 }}>
          {renderedContent}
        </View>
      </View>
    );
  }
);

export default CardContent;
