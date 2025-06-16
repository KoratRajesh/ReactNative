import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bodyText: { color: colors.typography.onyx, textAlign: 'center' },
  lottie: {
    height: 160,
    width: 260,
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
