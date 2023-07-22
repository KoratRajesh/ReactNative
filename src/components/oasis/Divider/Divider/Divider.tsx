import { View } from 'react-native';

import styles from './styles';
import { colors } from '@foundation';
import type { Props } from './types';

const Divider = ({ color = colors.chillGrey2 }: Props) => {
  const backgroundStyles = {
    backgroundColor: color,
  };
  return <View style={[styles.wrapper, backgroundStyles]} />;
};

export default Divider;
