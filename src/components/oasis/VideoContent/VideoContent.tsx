import { useIsFocused } from '@react-navigation/native';
import { Video, VideoProps } from 'expo-av';
import { styles } from './styles';
import { forwardRef } from 'react';

const VideoContent = forwardRef<Video, VideoProps>(
  ({ shouldPlay, isMuted, ...props }, ref) => {
    const isFocused = useIsFocused();
    const shouldPlayVideo = shouldPlay && isFocused;

    return (
      <Video
        ref={ref}
        isMuted={isMuted}
        shouldPlay={shouldPlayVideo}
        style={styles.media}
        {...props}
      />
    );
  }
);

export default VideoContent;
