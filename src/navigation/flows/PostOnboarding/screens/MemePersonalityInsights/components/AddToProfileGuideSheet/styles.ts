import { StyleSheet } from 'react-native';
import { borderRadii, dimensions, gridSystem } from '@foundation';

const bgColor = '#EEF5D9';
const styles = StyleSheet.create({
  bottomSheet: {
    gap: dimensions[6],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  bottomSheetContent: {
    gap: dimensions[6],
  },
  closeButton: {
    padding: dimensions[1.5],
  },
  headerWrapper: {
    alignItems: 'flex-end',
  },
  infoWrap: { textAlign: 'center' },
  lottie: {
    aspectRatio: 302 / 372,
    justifyContent: 'center',
  },
  lottieWrapper: {
    backgroundColor: bgColor,
    borderRadius: borderRadii.md,
    overflow: 'hidden',
  },
  wrapper: { gap: 10 },
});

export default styles;
