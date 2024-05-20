import { Pressable } from 'react-native';
import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { IconButton, PlusIcon } from '@components';

const CarouselAddImageCard = ({ onPress }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <IconButton
        icon={
          <PlusIcon
            color={colors._newColors.common.white}
            size={dimensions[3]}
          />
        }
      />
    </Pressable>
  );
};

export default CarouselAddImageCard;
