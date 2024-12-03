import { dimensions, gridSystem } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  doodle: {
    bottom: 66,
    left: 0,
    opacity: 0.06,
    position: 'absolute',
    right: 0,
    top: 0,
    width: '100%',
  },
  headerWrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
  keyboardFrame: { flex: 1, gap: dimensions[2] },
  listFallback: { flex: 1 },
  wrapper: {
    flex: 1,
    gap: dimensions[2],
  },
});

export default styles;
