import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  rightIconsWrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  wrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    zIndex: 1,
  },
});

export default styles;
