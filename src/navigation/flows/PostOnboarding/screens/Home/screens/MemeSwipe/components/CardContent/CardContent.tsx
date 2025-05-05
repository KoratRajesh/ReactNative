import { StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Blurhash } from 'react-native-blurhash';
import styles from './styles';
// import RnVideo from 'react-native-video';
import type { Props } from './types';
import { useVideoPlayQuery } from '@hooks';
import { forwardRef, useRef, useState } from 'react';
import { Show, VideoContent } from '@components';
import AnimatedLottieView from 'lottie-react-native';
import { AVPlaybackStatus, ResizeMode, Video } from 'expo-av';
import convertToProxy from 'react-native-video-cache';

const CardContent = forwardRef<Video, Props>(
  (
    {
      blurhash,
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
    const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
      if (status.isLoaded && status.isPlaying) {
        pd.current = pd.current + 100;

        setTotalPlayBackTime(pd.current / 1000);
        // setTotalPlayBackTime(
        //   pd.current + secondsPlayed - (pd.current % secondsPlayed)
        // );
        // pd.current =
        //   pd.current + secondsPlayed - (pd.current % secondsPlayed);
      }
    };
    const shouldPlay = shouldPlayVideo && playVideo;
    const renderedContent = isVideo ? (
      <VideoContent
        ref={videoRef}
        isLooping
        isMuted={isMuted}
        progressUpdateIntervalMillis={100}
        resizeMode={ResizeMode.CONTAIN}
        shouldPlay={shouldPlay}
        source={{ uri: convertToProxy(contentUrl) }}
        onLoad={() => setLoading(false)}
        onLoadStart={() => setLoading(true)}
        onPlaybackStatusUpdate={onPlaybackStatusUpdate}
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
              loop
              cacheComposition={false}
              source={require('@lottie/common/loader.json')}
              style={styles.lottie}
            />
          </View>
        </Show>
        <Blurhash blurhash={blurhash} style={StyleSheet.absoluteFillObject} />
        <View style={{ flex: 1, opacity: isFirst ? 1 : 0 }}>
          {renderedContent}
        </View>
      </View>
    );
  }
);

export default CardContent;
