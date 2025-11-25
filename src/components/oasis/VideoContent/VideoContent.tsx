// import Video, { ReactVideoProps, VideoRef } from 'react-native-video';

import { forwardRef } from 'react';
import { styles } from './styles';
import { useIsFocused } from '@react-navigation/native';

const VideoContent = forwardRef<any, any>(
  ({ muted, ...props }, ref) => {
    const isFocused = useIsFocused();

    return (
      // <Video
      //   ref={ref}
      //   muted={muted}
      //   paused={!isFocused}
      //   style={styles.media}
      //   {...props}
      //   viewType={0}
      // />
      null
    );
  }
);

export default VideoContent;
