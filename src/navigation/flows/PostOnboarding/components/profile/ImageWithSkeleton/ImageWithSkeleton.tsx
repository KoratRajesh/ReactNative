import { useReducer } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';

import { Show } from '@components';

import styles from './styles';

import type { Props } from './types';

const ImageWithSkeleton = ({
  source,
  style,
  contentFit = 'cover',
  imageStyle = {},
  ...props
}: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);

  return (
    <View style={[styles.wrapper, style]} {...props}>
      <Image
        contentFit={contentFit}
        source={source}
        style={[styles.image, imageStyle]}
        onLoad={markImageAsLoaded}
      />
      <Show when={!isImageLoaded}>
        <View style={[styles.image, styles.imageFallback]} />
      </Show>
    </View>
  );
};

export default ImageWithSkeleton;
