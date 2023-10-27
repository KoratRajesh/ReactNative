import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    backgroundColor: colors.black,
    opacity: 0.6,
    ...StyleSheet.absoluteFillObject,
  },
  innerView: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 20,
    flexDirection: 'row',
    gap: dimensions[3],
    marginTop: dimensions[15],
    padding: dimensions[3],
  },
  lottie: {
    height: 60,
    width: 42,
  },
  wrapper: { flex: 1, paddingHorizontal: dimensions[5] },
});

export default styles;
