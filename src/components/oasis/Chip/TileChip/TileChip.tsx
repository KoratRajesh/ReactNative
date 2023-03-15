import { View } from 'react-native';
import { Image } from 'expo-image';

import StyledText from '../../StyledText';

import styles from './styles';

import type { Props } from './types';

const TileChip = ({ icon, imageUrl, label }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <Image source={imageUrl} style={styles.chipImage} />
        <StyledText style={styles.chipTitle} variant="b2-m">
          {label}
        </StyledText>
      </View>
      {icon}
    </View>
  );
};

export default TileChip;
