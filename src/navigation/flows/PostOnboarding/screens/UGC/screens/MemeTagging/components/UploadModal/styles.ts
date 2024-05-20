import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    backgroundColor: colors._newColors.common.black,
    opacity: 0.8,
    ...StyleSheet.absoluteFillObject,
  },
  innerView: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 16,
    flexDirection: 'row',
    gap: dimensions[3],
    marginTop: dimensions[15],
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  lottie: {
    height: 60,
    width: 42,
  },
  wrapper: { flex: 1, paddingHorizontal: dimensions[5] },
});

export default styles;
