import { View } from 'react-native';
import { Image } from 'expo-image';

import styles from './styles';

import type { Props } from './types';

const ImageTile = ({ url }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Image source={url} style={styles.image} />
    </View>
  );
};

export default ImageTile;
