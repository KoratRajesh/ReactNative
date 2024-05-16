import { View } from 'react-native';

import { Wave } from './components';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const WavyTopContainer = ({
  children,
  style,
  backgroundColor = colors._newColors.background.tidalGreen,
  variant = 'v1',
  width = '100%',
}: Props) => {
  return (
    <View style={{ width }}>
      <View style={styles.wave}>
        <Wave color={backgroundColor} hasOutline={variant === 'v1'} />
        <View style={[styles.gapFill, { backgroundColor }]} />
      </View>
      <View style={[{ backgroundColor }, style]}>{children}</View>
    </View>
  );
};

export default WavyTopContainer;
