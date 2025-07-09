import { Show, VideoContent } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useVideoPlayQuery } from '@hooks';
import { useIsFocused } from '@react-navigation/native';
import AnimatedLottieView from 'lottie-react-native';
import { forwardRef, useRef, useState } from 'react';
import { View } from 'react-native';
import { OnProgressData, ResizeMode, VideoRef } from 'react-native-video';
import styles from './styles';
import type { Props } from './types';

const CardContent = forwardRef<VideoRef, Props>(
  (
    {
      contentUrl,
      isMuted,
      isVideo,
      shouldPlayVideo,
      setTotalPlayBackTime,
      isFirst = true,
    },
    videoRef
  ) => {
    const { data: playVideo } = useVideoPlayQuery({
      select: (data) => data.playVideo,
      notifyOnChangeProps: ['data'],
    });
    const [loading, setLoading] = useState(false);

    const pd = useRef(0);
    const isFocused = useIsFocused();
    const onPlaybackStatusUpdate = (status: OnProgressData) => {
      if (status.currentTime > 0) {
        pd.current = pd.current + 100;
        setTotalPlayBackTime(pd.current / 1000);
      }
    };

    const renderedContent = isVideo ? (
      <VideoContent
        ref={videoRef}
        repeat
        muted={isMuted}
        paused={!isFocused || !playVideo || !shouldPlayVideo || !isFirst}
        progressUpdateInterval={100}
        resizeMode={ResizeMode.CONTAIN}
        source={{ uri: contentUrl }}
        onLoad={() => setLoading(false)}
        onLoadStart={() => setLoading(true)}
        onProgress={onPlaybackStatusUpdate}
      />
    ) : (
      <FastImage
        resizeMode="contain"
        source={{ uri: contentUrl }}
        style={styles.media}
        onLoad={() => setLoading(false)}
        onLoadStart={() => setLoading(true)}
      />
    );

    return (
      <View style={styles.wrapper}>
        <Show when={loading}>
          <View style={styles.loaderWrapper}>
            <AnimatedLottieView
              autoPlay
              cacheComposition
              hardwareAccelerationAndroid
              loop
              source={require('@lottie/common/loader.json')}
              style={styles.lottie}
            />
          </View>
        </Show>
        <View style={{ flex: 1, opacity: isFirst ? 1 : 1 }}>
          {renderedContent}
        </View>
      </View>
    );
  }
);

export default CardContent;
