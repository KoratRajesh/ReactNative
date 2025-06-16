import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const ImageTile = ({ url, variant }: Props) => {
  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor:
            variant === 'blue'
              ? colors.background.arcticBlue
              : colors.background.tidalGreen,
        },
      ]}
    >
      <FastImage source={{ uri: url }} style={styles.image} />
    </View>
  );
};

export default ImageTile;
