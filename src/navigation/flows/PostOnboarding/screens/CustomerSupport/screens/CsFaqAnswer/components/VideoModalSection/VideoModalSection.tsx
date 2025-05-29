import { useRef, useState } from 'react';
import { ResizeMode, Video } from 'expo-av';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  BottomModal,
  BottomModalRef,
  PlayIcon,
  PauseIcon,
  Show,
} from '@components';

import { colors } from '@foundation';
import styles from './styles';
import { useAppAssets } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const VideoModalSection = () => {
  const bottomModalRef = useRef<BottomModalRef>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const { data: syd_vid = '' } = useAppAssets({
    select: (data) => data.other.sydney_video,
  });

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const onPressVideo = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'CTA: Video modal',
    });
    bottomModalRef.current?.present();
  };
  return (
    <>
      <Pressable onPress={onPressVideo}>
        <View style={styles.playIconWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/invite-flow/play-large.webp')}
            style={styles.playIcon}
          />
        </View>
        <Video
          isMuted
          shouldPlay={false}
          source={{ uri: syd_vid }}
          style={styles.video}
        />
      </Pressable>
      <BottomModal ref={bottomModalRef}>
        <View style={styles.modalWrapper}>
          <Video
            isMuted={false}
            resizeMode={ResizeMode.COVER}
            shouldPlay={isPlaying}
            source={{ uri: syd_vid }}
            style={styles.modalVideo}
          />
          <Pressable style={styles.modalPlayIcon} onPress={togglePlay}>
            <Show
              fallback={<PauseIcon color={colors.common.white} />}
              when={!isPlaying}
            >
              <View style={{ left: 1 }}>
                <PlayIcon color={colors.common.white} />
              </View>
            </Show>
          </Pressable>
        </View>
      </BottomModal>
    </>
  );
};

export default VideoModalSection;
