import { Pressable } from 'react-native';

import FastImage from 'react-native-fast-image';
import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const CarouselAddImageCard = ({ onPress }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <FastImage
        source={require('@assets/images/common/add-button-icon.webp')}
        style={{ height: dimensions[6], width: dimensions[6] }}
      />
    </Pressable>
  );
};

export default CarouselAddImageCard;
