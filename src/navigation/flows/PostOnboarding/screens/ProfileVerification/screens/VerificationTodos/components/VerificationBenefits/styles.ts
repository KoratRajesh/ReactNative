import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: { color: colors.common.white, textAlign: 'center' },
  list: { gap: dimensions[5] },
  lottie: { alignSelf: 'center', aspectRatio: 1, width: dimensions[30] },
  text: { color: colors.typography.onyx },

  textButton: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  wrapper: {
    gap: dimensions[6],
  },
});

export default styles;
