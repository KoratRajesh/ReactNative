import { View, ViewStyle } from 'react-native';

import styles from './styles';
import { colors } from '@foundation';
import type { Props } from './types';

const Divider = ({
  color = colors._newColors.monoVariants.chillGrey_2,
  axis = 'horizontal',
}: Props) => {
  const backgroundStyles: ViewStyle = {
    backgroundColor: color,
  };
  const axisStyles: ViewStyle = {
    transform: axis === 'vertical' ? [{ rotateX: '-90deg' }] : undefined,
  };
  return <View style={[styles.wrapper, backgroundStyles, axisStyles]} />;
};

export default Divider;
