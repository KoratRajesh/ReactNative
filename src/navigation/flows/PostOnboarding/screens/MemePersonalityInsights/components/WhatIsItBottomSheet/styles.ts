import { StyleSheet } from 'react-native';
import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  bottomSheet: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  bottomSheetBodyWrapper: {
    position: 'relative',
    width: '100%',
  },
  bottomSheetContent: {
    gap: dimensions[6],
    width: '100%',
  },
  bottomSheetFooter: {
    width: '100%',
  },
  headerWrap: {
    gap: dimensions[3],
  },
  infoText: {
    color: colors.typography.onyx,
  },
  lottie: {
    height: dimensions[72],
    justifyContent: 'center',
  },
});

export default styles;
