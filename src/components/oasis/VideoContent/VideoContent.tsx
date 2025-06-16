import Video, { ReactVideoProps, VideoRef } from 'react-native-video';

import { forwardRef } from 'react';
import { styles } from './styles';
import { useIsFocused } from '@react-navigation/native';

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
        viewType={0}
      />
    );
  }
);

export default VideoContent;
