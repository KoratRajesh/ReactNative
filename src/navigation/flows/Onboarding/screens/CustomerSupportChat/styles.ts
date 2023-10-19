import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  headerWrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
  keyboardFrame: { gap: dimensions[2] },
  listFallback: { flex: 1 },
  wrapper: {
    flex: 1,
    gap: dimensions[2],
  },
});

export default styles;
