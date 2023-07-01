import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  footerWrapper: {
    marginTop: dimensions[4],
    paddingBottom: dimensions[4],
  },
  headerWrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
  listWrapper: {
    gap: dimensions[3],
    paddingBottom: dimensions[22],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
