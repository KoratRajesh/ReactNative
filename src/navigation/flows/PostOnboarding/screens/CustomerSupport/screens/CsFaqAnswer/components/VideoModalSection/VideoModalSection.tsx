import {
  BottomModal,
  BottomModalRef,
  PauseIcon,
  PlayIcon,
  Show,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { colors } from '@foundation';
import { useAppAssets } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import styles from './styles';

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
        <VideoView
          contentFit="contain"
          nativeControls={false}
          style={styles.video}
          player={useVideoPlayer({ uri: syd_vid }, (player) => {
            player.muted = true;
            player.pause();
          })}
        />
      </Pressable>
      <BottomModal ref={bottomModalRef}>
        <View style={styles.modalWrapper}>
          <VideoView
            contentFit="cover"
            nativeControls={false}
            style={styles.modalVideo}
            player={useVideoPlayer({ uri: syd_vid }, (player) => {
              player.muted = false;
              if (isPlaying) {
                player.play();
              } else {
                player.pause();
              }
            })}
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
