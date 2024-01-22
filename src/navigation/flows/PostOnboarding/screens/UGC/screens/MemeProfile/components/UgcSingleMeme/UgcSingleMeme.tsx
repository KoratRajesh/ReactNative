import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import styles, { commonItemStyles } from './styles';
import { useMemo } from 'react';
import { UgcMeme } from '@types';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.288)',
  'rgba(0, 0, 0, 0.6264)',
];

const Meme = ({ item, index }: { item: UgcMeme; index: number }) => {
  const itemStyles = useMemo(() => {
    return commonItemStyles(2, index);
  }, [index]);

  return (
    <View style={itemStyles}>
      <FastImage
        source={{ uri: item.thumbnailUrl ?? '' }}
        style={styles.memeMedia}
        //   onLoadEnd={() => setIsMediaLoading(false)}
        //   onLoadStart={() => setIsMediaLoading(true)}
      />
      <LinearGradient
        colors={gradientColors}
        end={{ x: 0, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.gradient}
      />
    </View>
  );
};

export default Meme;
