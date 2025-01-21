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
    width: '100%',
  },
  closeButton: {
    padding: dimensions[1.5],
  },
  headerWrapper: {
    alignItems: 'flex-end',
  },
  lottie: {
    aspectRatio: 302 / 372,
    height: 372,
    justifyContent: 'center',
  },
  lottieWrapper: {
    backgroundColor: bgColor,
    borderRadius: borderRadii.md,
  },
  wrapper: { gap: 10 },
});

export default styles;
