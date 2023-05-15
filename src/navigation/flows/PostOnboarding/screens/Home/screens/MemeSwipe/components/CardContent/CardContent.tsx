import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { ResizeMode, Video, VideoProps } from 'expo-av';
import { useIsFocused } from '@react-navigation/native';

import styles from './styles';

import type { Props } from './types';
import { BookmarkIcon, ShareIcon } from '@components';
import { colors, dimensions } from '@foundation';

const CardContent = ({
  blurhash,
  contentUrl,
  isVideo,
  shouldPlayVideo,
  onPressShare,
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

      <View style={styles.actionBar}>
        <Pressable onPress={onPressShare}>
          <ShareIcon color={colors.white} size={dimensions[8]} />
        </Pressable>
        <Pressable onPress={onPressShare}>
          <BookmarkIcon color={colors.white} size={dimensions[8]} />
        </Pressable>
      </View>
    </View>
  );
};

const VideoContent = ({ shouldPlay, ...props }: VideoProps) => {
  const isFocused = useIsFocused();
  const shouldPlayVideo = shouldPlay && isFocused;

  return <Video shouldPlay={shouldPlayVideo} style={styles.media} {...props} />;
};

export default CardContent;
