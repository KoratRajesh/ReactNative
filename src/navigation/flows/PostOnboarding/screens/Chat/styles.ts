import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  headerWrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
  innerWrapper: {
    flex: 1,
    gap: dimensions[3],
  },
  keyboardFrame: { gap: dimensions[2] },
  list: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[1],
  },
  spinnerWrapper: { marginVertical: dimensions[1] },
  wrapper: {
    flex: 1,
    gap: dimensions[2],
  },
});

export default styles;
