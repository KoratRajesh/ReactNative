import { Image, StyleSheet, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { ResizeMode } from 'expo-av';
import { VideoContent } from '@components';

import styles from './styles';

import type { Props } from './types';

const CardContent = ({
  contentUrl,
  isMuted,
  isVideo,
  shouldPlayVideo,
}: Props) => {
  const renderedContent = isVideo ? (
    <VideoContent
      isLooping
      isMuted={isMuted}
      resizeMode={ResizeMode.CONTAIN}
      shouldPlay={shouldPlayVideo}
      source={{ uri: contentUrl }}
    />
  ) : (
    <Image
      resizeMethod="scale"
      resizeMode="contain"
      source={{ uri: contentUrl }}
      style={styles.media}
    />
  );

  return (
    <View style={styles.wrapper}>
      <ExpoImage style={StyleSheet.absoluteFillObject} />
      {renderedContent}
    </View>
  );
};

export default CardContent;
