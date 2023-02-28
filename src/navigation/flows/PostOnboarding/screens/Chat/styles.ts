import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  headerWrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
  list: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
  spinnerWrapper: { marginVertical: dimensions[1] },
  wrapper: {
    flex: 1,
    gap: dimensions[2],
  },
});

export default styles;
