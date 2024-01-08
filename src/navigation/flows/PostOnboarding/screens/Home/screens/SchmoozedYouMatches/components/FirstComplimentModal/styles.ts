import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    opacity: 0.6,
  },
  innerWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
