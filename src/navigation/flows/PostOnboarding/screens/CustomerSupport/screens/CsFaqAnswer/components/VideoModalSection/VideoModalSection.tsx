import { useRef, useState } from 'react';
import { ResizeMode, Video } from 'expo-av';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import {
  BottomModal,
  BottomModalRef,
  PlayIcon,
  PauseIcon,
  Show,
} from '@components';

import { colors } from '@foundation';
import styles from './styles';

const uri =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/syd_video/syd_video_klxavq.mp4';
const VideoModalSection = () => {
  const bottomModalRef = useRef<BottomModalRef>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const onPressVideo = () => {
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
          source={{ uri }}
          style={styles.video}
        />
      </Pressable>
      <BottomModal ref={bottomModalRef}>
        <View style={styles.modalWrapper}>
          <Video
            isMuted={false}
            resizeMode={ResizeMode.COVER}
            shouldPlay={isPlaying}
            source={{ uri }}
            style={styles.modalVideo}
          />
          <Pressable style={styles.modalPlayIcon} onPress={togglePlay}>
            <Show
              fallback={<PauseIcon color={colors.common.white} />}
              when={!isPlaying}
            >
              <PlayIcon color={colors.common.white} />
            </Show>
          </Pressable>
        </View>
      </BottomModal>
    </>
  );
};

export default VideoModalSection;
