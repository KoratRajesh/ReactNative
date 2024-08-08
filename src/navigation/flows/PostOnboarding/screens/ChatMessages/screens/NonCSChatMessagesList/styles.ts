import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  doodle: {
    bottom: 10,
    left: 0,
    opacity: 0.06,
    position: 'absolute',
    right: 0,
    top: 0,
    width: '100%',
  },
  headerWrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
  keyboardFrame: {
    gap: dimensions[0],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[2],
  },
});

export default styles;
