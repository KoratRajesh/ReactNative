import { useRef, useState } from 'react';
import { ResizeMode, Video } from 'expo-av';
import { Pressable, View } from 'react-native';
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
          <Pressable style={styles.playIcon} onPress={togglePlay}>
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
