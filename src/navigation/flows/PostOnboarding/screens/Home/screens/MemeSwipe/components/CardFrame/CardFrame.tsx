import { View } from 'react-native';

import styles from './styles';

import type { Props } from './types';

const CardFrame = ({ children, extraStyles }: Props) => {
  return (
    <View style={[styles.wrapper, extraStyles ?? null]}>
      <View style={styles.contentWrapper}>{children}</View>
    </View>
  );
};

export default CardFrame;
