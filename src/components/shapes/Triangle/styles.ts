import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  inverted: {
    transform: [{ rotate: '180deg' }],
  },
  triangle: {
    backgroundColor: colors.common.transparent,
    borderLeftColor: colors.common.transparent,
    borderRightColor: colors.common.transparent,
    borderStyle: 'solid',
    height: 0,
    width: 0,
  },
});

export default styles;
