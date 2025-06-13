import { useIsFocused } from '@react-navigation/native';
import { styles } from './styles';
import { forwardRef } from 'react';
import Video, { ReactVideoProps, VideoRef } from 'react-native-video';

const VideoContent = forwardRef<VideoRef, ReactVideoProps>(
  ({ muted, ...props }, ref) => {
    const isFocused = useIsFocused();

    return (
      <Video
        ref={ref}
        muted={muted}
        paused={!isFocused}
        style={styles.media}
        {...props}
      />
    );
  }
);

export default VideoContent;
