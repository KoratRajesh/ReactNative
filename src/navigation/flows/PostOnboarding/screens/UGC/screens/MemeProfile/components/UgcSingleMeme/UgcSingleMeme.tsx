import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import styles, { commonItemStyles } from './styles';
import { useMemo, useState } from 'react';
import { UgcMeme } from '@types';
import { Show } from '@components';
import MemeFooter from '../MemeFooter';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.288)',
  'rgba(0, 0, 0, 0.6264)',
];

const Meme = ({ item, index }: { item: UgcMeme; index: number }) => {
  const [imageDimensions, setImageDimensions] = useState({
    height: 0,
    width: 0,
  });
  const isVideo = item.type === 'video';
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
      <FastImage
        source={{ uri: item.thumbnailUrl ?? '' }}
        style={styles.memeMedia}
      />
      <LinearGradient
        colors={gradientColors}
        end={{ x: 0, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.gradient}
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
      <View style={styles.footerWrapper}>
        <MemeFooter item={item} />
      </View>
    </View>
  );
};

export default Meme;
