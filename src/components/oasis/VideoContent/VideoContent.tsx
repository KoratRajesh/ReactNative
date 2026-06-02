import {
  VideoPlayer,
  VideoSource,
  VideoView,
  useVideoPlayer,
} from 'expo-video';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { ViewStyle } from 'react-native';
import { styles } from './styles';
import { useIsFocused } from '@react-navigation/native';
import { AppState } from 'react-native';

export type VideoContentProps = {
  source: VideoSource;
  muted?: boolean;
  paused?: boolean;
  repeat?: boolean;
  progressUpdateInterval?: number;
  contentFit?: 'contain' | 'cover' | 'fill';
  onLoad?: () => void;
  onLoadStart?: () => void;
  onProgress?: (data: { currentTime: number }) => void;
  onEnd?: () => void;
  style?: ViewStyle;
};

// const VideoContent = forwardRef<VideoPlayer, VideoContentProps>(
//   (
//     {
//       source,
//       muted = false,
//       paused = false,
//       repeat = false,
//       progressUpdateInterval,
//       contentFit = 'contain',
//       onLoad,
//       onLoadStart,
//       onProgress,
//       onEnd,
//       style,
//     },
//     ref
//   ) => {
//     const isFocused = useIsFocused();
//     const playerRef = useRef<VideoPlayer | null>(null);
//     const hasStarted = useRef(false);
//     const hasLoaded = useRef(false);

//     // 🔥 FORCE new player when source changes
//     const player = useVideoPlayer(source);

//     playerRef.current = player;
//     useImperativeHandle(ref, () => player, [player]);

//     const fireOnLoadOnce = useCallback(() => {
//       if (hasLoaded.current) return;
//       hasLoaded.current = true;
//       onLoad?.();
//     }, [onLoad]);

//     // onLoadStart
//     useEffect(() => {
//       onLoadStart?.();
//       hasStarted.current = false;
//       hasLoaded.current = false;

//       // Check if already ready
//       if (player.status === 'readyToPlay') {
//         fireOnLoadOnce();
//       }
//     }, [onLoadStart, source, player, fireOnLoadOnce]);

//     // cleanup (CRITICAL)
//     useEffect(() => {
//       return () => {
//         try {
//           playerRef.current?.pause();
//           playerRef.current?.replace(null);
//         } catch {
//           //
//         }
//         playerRef.current = null;
//       };
//     }, [source]);

//     // status
//     useEffect(() => {
//       const statusSubscription = player.addListener(
//         'statusChange',
//         ({ status }) => {
//           if (status === 'readyToPlay') {
//             fireOnLoadOnce();

//             if (!hasStarted.current && !paused && isFocused) {
//               hasStarted.current = true;
//               player.muted = muted;
//               player.loop = repeat;

//               if (progressUpdateInterval) {
//                 player.timeUpdateEventInterval = progressUpdateInterval / 1000;
//               }

//               player.play();
//             }
//           }
//         }
//       );

//       const playingSubscription = player.addListener(
//         'playingChange',
//         ({ isPlaying }) => {
//           if (isPlaying) {
//             fireOnLoadOnce();
//           }
//         }
//       );

//       const timeUpdateSubscription = player.addListener(
//         'timeUpdate',
//         ({ currentTime }) => {
//           if (currentTime > 0) {
//             fireOnLoadOnce();
//           }

//           onProgress?.({ currentTime });

//           if (
//             !repeat &&
//             player.duration > 0 &&
//             currentTime >= player.duration - 0.05
//           ) {
//             onEnd?.();
//           }
//         }
//       );

//       return () => {
//         statusSubscription.remove();
//         playingSubscription.remove();
//         timeUpdateSubscription.remove();
//       };
//     }, [
//       player,
//       paused,
//       isFocused,
//       muted,
//       repeat,
//       progressUpdateInterval,
//       fireOnLoadOnce,
//       onProgress,
//       onEnd,
//     ]);

//     // pause / resume
//     useEffect(() => {
//       if (!hasStarted.current) return;

//       if (paused || !isFocused) {
//         player.pause();
//       } else {
//         player.play();
//       }
//     }, [paused, isFocused, player]);

//     return (
//       <VideoView
//         key={JSON.stringify(source)}
//         contentFit={contentFit}
//         nativeControls={false}
//         player={player}
//         style={style || styles.media}
//       />
//     );
//   }
// );

type Props = {
  source: VideoSource;
  muted?: boolean;
  paused?: boolean;
  repeat?: boolean;
  contentFit?: 'contain' | 'cover' | 'fill';
  style?: ViewStyle;
};

const VideoContent = forwardRef<VideoPlayer, Props>(
  (
    {
      source,
      muted = true,
      paused = false,
      repeat = false,
      contentFit = 'cover',
      style,
    },
    ref
  ) => {
    const isFocused = useIsFocused();
    const readyRef = useRef(false);
    const appState = useRef(AppState.currentState);

    const player = useVideoPlayer(isFocused ? source : null, (player) => {
      player.muted = muted;
      player.loop = repeat;
    });

    useImperativeHandle(ref, () => player, [player]);

    // Track app state (CRITICAL for login screen)
    useEffect(() => {
      const sub = AppState.addEventListener('change', (state) => {
        appState.current = state;
      });
      return () => sub.remove();
    }, []);

    // SAFE event-based playback
    useEffect(() => {
      if (!player) return;

      const playIfReady = () => {
        if (!paused && isFocused && appState.current === 'active') {
          try {
            if (player.status === 'readyToPlay') {
              player.play();
            }
          } catch (error) {
            // Player might be in an unstable state or disposed
            console.warn('VideoPlayer play/status error:', error);
          }
        }
      };

      // Check immediately (in case we missed the event or are just unpausing)
      playIfReady();

      const statusSub = player.addListener('statusChange', ({ status }) => {
        if (status === 'readyToPlay') {
          readyRef.current = true;
          playIfReady();
        }
      });

      return () => {
        statusSub.remove();
        readyRef.current = false;
      };
    }, [player, paused, isFocused]);

    // Pause on blur / background
    useEffect(() => {
      if (!player || !readyRef.current) return;

      if (!isFocused || paused || appState.current !== 'active') {
        try {
          player.pause();
        } catch {
          //
        }
      }
    }, [player, paused, isFocused]);

    return (
      <VideoView
        key={isFocused ? 'focused' : 'blurred'}
        contentFit={contentFit}
        nativeControls={false}
        player={player}
        style={style || styles.media}
      />
    );
  }
);

export default VideoContent;
