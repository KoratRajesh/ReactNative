import { useReducer, useState } from 'react';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { Show } from '@components';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const ImageWithSkeleton = ({
  source,
  style,
  resizeMode = 'cover',
  variant = 'blue',
  imageStyle = {},
  ...props
}: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);
  const [loadFailed, setLoadFailed] = useState(false);

  const fallback =
    variant === 'green'
      ? require('@images/common/no-image-fount-green.webp')
      : require('@images/common/no-image-fount-blue.webp');
  return (
    <View style={[styles.wrapper, style]} {...props}>
      <FastImage
        resizeMode={resizeMode}
        source={loadFailed ? fallback : source}
        style={[styles.image, imageStyle]}
        onError={() => setLoadFailed(true)}
        onLoad={markImageAsLoaded}
      />
      <Show when={!isImageLoaded}>
        <View
          style={[
            styles.imageFallbackWrapper,
            {
              backgroundColor:
                variant === 'blue'
                  ? colors.primary.blueShadesBlue_10
                  : colors.greenShades.gShadesGreen_9,
            },
          ]}
        >
          <View style={[styles.image, styles.imageFallback]}>
            <FastImage
              resizeMode="contain"
              style={styles.thumbnailIcon}
              source={
                variant === 'blue'
                  ? require('@images/user-profile-edit-screen/empty-movies.webp')
                  : require('@images/user-profile-edit-screen/empty-movies-green.webp')
              }
            />
          </View>
        </View>
      </Show>
    </View>
  );
};

export default ImageWithSkeleton;
