import { View } from 'react-native';

import styles from './styles';

import type { Props } from './types';

const CardFrame = ({ children }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>{children}</View>
    </View>
  );
};

export default CardFrame;
