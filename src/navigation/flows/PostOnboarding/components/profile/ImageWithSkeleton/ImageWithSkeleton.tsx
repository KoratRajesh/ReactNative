import { useReducer } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Show } from '@components';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const ImageWithSkeleton = ({
  source,
  style,
  resizeMode = 'cover',
  variant,
  imageStyle = {},
  ...props
}: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);

  return (
    <View style={[styles.wrapper, style]} {...props}>
      <FastImage
        resizeMode={resizeMode}
        source={source}
        style={[styles.image, imageStyle]}
        onLoad={markImageAsLoaded}
      />
      <Show when={!isImageLoaded}>
        <View
          style={[
            styles.imageFallbackWrapper,
            {
              backgroundColor:
                variant === 'blue'
                  ? colors._newColors.primary.blueShadesBlue_10
                  : colors._newColors.greenShades.matchRecCard,
            },
          ]}
        >
          <View style={[styles.image, styles.imageFallback]}>
            <FastImage
              resizeMode="contain"
              source={require('@images/user-profile-edit-screen/empty-movies.webp')}
              style={{ height: 52, aspectRatio: 1 }}
            />
          </View>
        </View>
      </Show>
    </View>
  );
};

export default ImageWithSkeleton;
