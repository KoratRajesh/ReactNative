import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { AVPlaybackStatus, ResizeMode, Video } from 'expo-av';
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CrossIcon,
  MuteIcon,
  Show,
  TopNavIconButton,
  UnMuteIcon,
} from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useState } from 'react';
import { useAuth } from '@hooks';

const MessageMediaScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const authToken = useAuth((auth) => auth.token);
  const headerStyle = { top: Math.max(dimensions[14], top) };
  const [isMuted, setIsMuted] = useState(false);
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
              style={styles.image}
              source={{
                uri: media.url,
                headers: {
                  Authorization: authToken ?? '',
                },
              }}
            />
          }
        >
          <Video
            isLooping
            shouldPlay
            isMuted={isMuted}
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
          icon={
            <CrossIcon
              color={colors._newColors.typography.vampireBlack}
              size={dimensions[4]}
            />
          }
          onPress={dismissScreen}
        />
      </View>
      {isVideo ? (
        <View
          style={{
            position: 'absolute',
            right: 6,
            bottom: 12,
          }}
        >
          <TopNavIconButton
            size="md"
            icon={
              isMuted ? (
                <UnMuteIcon
                  color={colors._newColors.primary.yaleBlue}
                  size={dimensions[4.5]}
                />
              ) : (
                <MuteIcon
                  color={colors._newColors.primary.yaleBlue}
                  size={dimensions[4.5]}
                />
              )
            }
            onPress={() => setIsMuted(!isMuted)}
          />
        </View>
      ) : null}
    </View>
  );
};

export default MessageMediaScreen;
