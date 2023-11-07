import { StyleSheet, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ResizeMode } from 'expo-av';
import { Blurhash } from 'react-native-blurhash';
import styles from './styles';

import type { Props } from './types';
import { VideoContent } from '@components';
import { useVideoPlayQuery } from '@hooks';

const CardContent = ({
  blurhash,
  contentUrl,
  isMuted,
  isVideo,
  shouldPlayVideo,
}: Props) => {
  const { data } = useVideoPlayQuery();
  const shouldPlay = shouldPlayVideo && data?.playVideo;
  const renderedContent = isVideo ? (
    <VideoContent
      isLooping
      isMuted={isMuted}
      resizeMode={ResizeMode.CONTAIN}
      shouldPlay={shouldPlay}
      source={{ uri: contentUrl }}
    />
  ) : (
    <FastImage
      resizeMode="contain"
      source={{ uri: contentUrl }}
      style={styles.media}
    />
  );

  return (
    <View style={styles.wrapper}>
      <Blurhash blurhash={blurhash} style={StyleSheet.absoluteFillObject} />
      {renderedContent}
    </View>
  );
};

export default CardContent;
