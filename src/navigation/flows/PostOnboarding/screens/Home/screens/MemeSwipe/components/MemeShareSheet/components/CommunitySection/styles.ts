import { dimensions, gridSystem } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footerWrapper: {
    paddingBottom: dimensions[4],
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  listWrapper: {
    gap: dimensions[3],
    paddingBottom: 4,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  wrapper: {
    gap: dimensions[4],
  },
});

export default styles;
