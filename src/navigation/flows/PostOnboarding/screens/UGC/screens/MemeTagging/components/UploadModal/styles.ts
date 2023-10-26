import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    backgroundColor: colors.black,
    opacity: 0.6,
    ...StyleSheet.absoluteFillObject,
  },
  lottie: {
    alignSelf: 'center',
    height: 40,
    width: 32,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[3],
  },
});

export default styles;
