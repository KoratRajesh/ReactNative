import { StyleSheet, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles, { commonItemStyles } from './styles';
import { useMemo, useState } from 'react';
import { Show } from '@components';
import { Props } from './types';
import { Blurhash } from 'react-native-blurhash';

const Meme = ({ contentBlurhash, index, mediaType, url }: Props) => {
  const [imageDimensions, setImageDimensions] = useState({
    height: 0,
    width: 0,
  });
  const isVideo = mediaType === 'video';
  const itemStyles = useMemo(() => {
    return commonItemStyles(2, index);
  }, [index]);

  return (
    <View
      style={itemStyles}
      onLayout={(e) =>
        setImageDimensions({
          height: e.nativeEvent.layout.height,
          width: e.nativeEvent.layout.width,
        })
      }
    >
      <Blurhash
        blurhash={contentBlurhash}
        style={StyleSheet.absoluteFillObject}
      />
      <FastImage
        resizeMode="contain"
        source={{ uri: url ?? '' }}
        style={styles.memeMedia}
      />

      <Show when={isVideo}>
        <FastImage
          source={require('@images/UGCFlow/MemePreview.webp')}
          style={[
            styles.playButton,
            {
              top: imageDimensions.height / 2 - 16,
              left: imageDimensions.width / 2 - 16,
            },
          ]}
        />
      </Show>
    </View>
  );
};

export default Meme;
