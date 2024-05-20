import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.6,
  },
  lottie: { aspectRatio: 1, height: dimensions[15] },
  wrapper: { alignItems: 'center', flex: 1, justifyContent: 'center' },
});

export default styles;
