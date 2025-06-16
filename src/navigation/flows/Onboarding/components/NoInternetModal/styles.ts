import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomWrapper: {
    alignItems: 'center',
    gap: dimensions[6],
  },
  lottie: {
    aspectRatio: 1 / 1,
    width: dimensions[22],
  },
  title: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[1],
  },
});

export default styles;
