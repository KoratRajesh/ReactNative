import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    backgroundColor: colors.common.black,
    opacity: 0.6,
    ...StyleSheet.absoluteFillObject,
  },
  innerView: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    gap: dimensions[4],
    marginTop: dimensions[14],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  lottie: {
    height: dimensions[10],
    width: dimensions[10],
  },
  wrapper: { flex: 1, paddingHorizontal: dimensions[5] },
});

export default styles;
