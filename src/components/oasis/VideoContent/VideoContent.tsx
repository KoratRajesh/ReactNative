import {
  VideoPlayer,
  VideoSource,
  VideoView,
  useVideoPlayer,
} from 'expo-video';

import { useIsFocused } from '@react-navigation/native';
import { useEventListener } from 'expo';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { ViewStyle } from 'react-native';
import { styles } from './styles';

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
  viewType?: number;
  style?: ViewStyle;
};

const VideoContent = forwardRef<VideoPlayer, VideoContentProps>(
  (
    {
      muted,
      paused,
      source,
      repeat,
      onLoad,
      onLoadStart,
      onProgress,
      onEnd,
      progressUpdateInterval,
      contentFit = 'contain',
      style,
    },
    ref
  ) => {
    const isFocused = useIsFocused();
    const [playerStatus, setPlayerStatus] = useState<string>('idle');

    // Create the player
    const player = useVideoPlayer(source, (player) => {
      player.muted = muted ?? false;
      player.loop = repeat ?? false;

      if (progressUpdateInterval) {
        player.timeUpdateEventInterval = progressUpdateInterval / 1000;
      }
    });

    // Call onLoadStart when component mounts
    useEffect(() => {
      if (onLoadStart) {
        onLoadStart();
      }
    }, [onLoadStart]);

    // Listen to status changes using useEventListener (from expo docs)
    useEventListener(player, 'statusChange', ({ status }) => {
      setPlayerStatus(status);

      if (status === 'readyToPlay' && onLoad) {
        onLoad();
      } else if (status === 'error' && onLoad) {
        onLoad();
      }
    });

    // Listen to time updates for progress
    useEventListener(player, 'timeUpdate', ({ currentTime }) => {
      if (onProgress) {
        onProgress({ currentTime });
      }
    });

    // Listen to playing changes for onEnd
    useEventListener(player, 'playingChange', ({ isPlaying }) => {
      if (!isPlaying && onEnd && player.currentTime >= player.duration - 0.1) {
        onEnd();
      }
    });

    // Control playback based on paused prop and screen focus
    useEffect(() => {
      if (playerStatus !== 'readyToPlay') return;

      const shouldPause = paused || !isFocused;

      if (shouldPause) {
        player.pause();
      } else {
        player.play();
      }
    }, [paused, isFocused, player, playerStatus]);

    // Update muted state
    useEffect(() => {
      if (playerStatus === 'readyToPlay') {
        player.muted = muted ?? false;
      }
    }, [muted, player, playerStatus]);

    // Update loop state
    useEffect(() => {
      if (playerStatus === 'readyToPlay') {
        player.loop = repeat ?? false;
      }
    }, [repeat, player, playerStatus]);

    useImperativeHandle(ref, () => player, [player]);

    return (
      <VideoView
        contentFit={contentFit}
        nativeControls={false}
        player={player}
        style={style || styles.media}
      />
    );
  }
);

export default VideoContent;
