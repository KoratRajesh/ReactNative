import { StyleSheet, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Blurhash } from 'react-native-blurhash';
import styles from './styles';
// import RnVideo from 'react-native-video';
import type { Props } from './types';
import { useVideoPlayQuery } from '@hooks';
import { forwardRef, useState } from 'react';
import { Show, VideoContent } from '@components';
import AnimatedLottieView from 'lottie-react-native';
import { ResizeMode, Video } from 'expo-av';
import convertToProxy from 'react-native-video-cache';

const CardContent = forwardRef<Video, Props>(
  ({ blurhash, contentUrl, isMuted, isVideo, shouldPlayVideo }, videoRef) => {
    const { data: playVideo } = useVideoPlayQuery({
      select: (data) => data.playVideo,
      notifyOnChangeProps: ['data'],
    });
    const [loading, setLoading] = useState(false);
    const shouldPlay = shouldPlayVideo && playVideo;
    const renderedContent = isVideo ? (
      <VideoContent
        ref={videoRef}
        isLooping
        isMuted={isMuted}
        resizeMode={ResizeMode.CONTAIN}
        shouldPlay={shouldPlay}
        source={{ uri: convertToProxy(contentUrl) }}
        onLoad={() => setLoading(false)}
        onLoadStart={() => setLoading(true)}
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
              source={require('@lottie/common/loader.json')}
              style={styles.lottie}
            />
          </View>
        </Show>
        <Blurhash blurhash={blurhash} style={StyleSheet.absoluteFillObject} />
        {renderedContent}
      </View>
    );
  }
);

export default CardContent;
