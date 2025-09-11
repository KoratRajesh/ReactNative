import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  bottomSheet: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  bottomSheetContent: {
    gap: dimensions[6],
  },
  complimentIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  lottie: {
    aspectRatio: 240 / 146,
    justifyContent: 'center',
  },
  lottieWrapper: {
    borderRadius: borderRadii.md,
    overflow: 'hidden',
  },
  title: {
    color: colors.background.tidalGreen,
  },
  whiteText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: { gap: dimensions[7] },
});

export default styles;
