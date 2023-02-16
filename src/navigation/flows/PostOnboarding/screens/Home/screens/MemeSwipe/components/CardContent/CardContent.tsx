import { Image, StyleSheet, View } from 'react-native';
import { Blurhash } from 'react-native-blurhash';
import { ResizeMode, Video } from 'expo-av';

import styles from './styles';

import type { Props } from './types';

const CardContent = ({
  blurhash,
  contentUrl,
  isVideo,
  shouldPlayVideo,
}: Props) => {
  const renderedContent = isVideo ? (
    <Video
      isLooping
      resizeMode={ResizeMode.CONTAIN}
      shouldPlay={shouldPlayVideo}
      source={{ uri: contentUrl }}
      style={styles.media}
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
      <Blurhash blurhash={blurhash} style={StyleSheet.absoluteFillObject} />
      {renderedContent}
    </View>
  );
};

export default CardContent;
