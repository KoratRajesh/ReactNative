import { Pressable } from 'react-native';
import { Path, Svg } from 'react-native-svg';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const CarouselAddImageCard = ({ onPress }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <Svg fill="none" height={dimensions[8]} width={dimensions[8]}>
        <Path
          d="M16 4.364v23.272M4.364 16h23.272"
          stroke={colors.trexPurple}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      </Svg>
    </Pressable>
  );
};

export default CarouselAddImageCard;
