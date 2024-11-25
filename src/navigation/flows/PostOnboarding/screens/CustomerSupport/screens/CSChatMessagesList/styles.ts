import { dimensions, gridSystem } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  headerWrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
  keyboardFrame: { flex: 1, gap: dimensions[2] },
  listFallback: { flex: 1 },
  wrapper: {
    flex: 1,
    gap: dimensions[2],
  },
});

export default styles;
