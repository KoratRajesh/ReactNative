import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { AVPlaybackStatus, ResizeMode, Video } from 'expo-av';
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CrossIcon,
  ProgressBarBase,
  Show,
  TopNavIconButton,
} from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const MessageMediaScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const headerStyle = { top: Math.max(dimensions[14], top) };

  const { media } = route.params;
  const isVideo = media.type === 'video';
  const dismissScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const progressPercent = useSharedValue(0);
  const updatePlaybackProgress = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      const progressValue =
        (status.positionMillis / (status.durationMillis ?? 1)) * 100;
      progressPercent.value = progressValue;
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.mediaWrapper}>
        <Show
          when={isVideo}
          fallback={
            <FastImage
              resizeMode="contain"
              source={{ uri: media.url }}
              style={styles.image}
            />
          }
        >
          <Video
            isLooping
            shouldPlay
            progressUpdateIntervalMillis={16}
            resizeMode={ResizeMode.CONTAIN}
            source={{ uri: media.url }}
            style={styles.image}
            onPlaybackStatusUpdate={updatePlaybackProgress}
          />
        </Show>
      </View>

      <View style={[styles.headerWrapper, headerStyle]}>
        <TopNavIconButton
          icon={<CrossIcon color={colors.vampireBlack} size={dimensions[4]} />}
          onPress={dismissScreen}
        />

        <Show when={isVideo}>
          <ProgressBarBase
            color={colors.sunYellow}
            progress={progressPercent}
            variant="sm"
          />
        </Show>
      </View>
    </View>
  );
};

export default MessageMediaScreen;
