import { useIsFocused } from '@react-navigation/native';
import { Video, VideoProps } from 'expo-av';
import { styles } from './styles';
import { useRef } from 'react';

const VideoContent = ({ shouldPlay, isMuted, ...props }: VideoProps) => {
  const videoRef = useRef<Video>(null);

  const isFocused = useIsFocused();
  const shouldPlayVideo = shouldPlay && isFocused;
  return (
    <Video
      ref={videoRef}
      isMuted={isMuted}
      shouldPlay={shouldPlayVideo}
      style={styles.media}
      {...props}
    />
  );
};

export default VideoContent;
