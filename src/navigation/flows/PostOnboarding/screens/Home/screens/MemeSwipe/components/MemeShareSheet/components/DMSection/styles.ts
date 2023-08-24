import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  footerWrapper: {
    paddingBottom: dimensions[4],
  },
  headerWrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
  listWrapper: {
    gap: dimensions[3],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  wrapper: {
    gap: dimensions[4],
  },
});

export default styles;
