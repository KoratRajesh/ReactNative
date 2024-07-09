import { dimensions, gridSystem } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomSheet: {
    gap: dimensions[7],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[2.5],
  },
  bottomSheetBodyWrapper: {
    position: 'relative',
    width: '100%',
  },
  bottomSheetContent: {
    alignItems: 'center',
    gap: dimensions[4],
    width: '100%',
  },
  bottomSheetFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    width: '100%',
  },
});

export default styles;
