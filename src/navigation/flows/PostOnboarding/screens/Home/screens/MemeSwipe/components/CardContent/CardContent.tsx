import { Image, StyleSheet, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { ResizeMode, Video, VideoProps } from 'expo-av';
import { useIsFocused } from '@react-navigation/native';

import styles from './styles';

import type { Props } from './types';

const CardContent = ({
  blurhash,
  contentUrl,
  isVideo,
  shouldPlayVideo,
}: Props) => {
  const renderedContent = isVideo ? (
    <VideoContent
      isLooping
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
      <ExpoImage placeholder={blurhash} style={StyleSheet.absoluteFillObject} />
      {renderedContent}
    </View>
  );
};

const VideoContent = ({ shouldPlay, ...props }: VideoProps) => {
  const isFocused = useIsFocused();
  const shouldPlayVideo = shouldPlay && isFocused;

  return <Video shouldPlay={shouldPlayVideo} style={styles.media} {...props} />;
};

export default CardContent;
