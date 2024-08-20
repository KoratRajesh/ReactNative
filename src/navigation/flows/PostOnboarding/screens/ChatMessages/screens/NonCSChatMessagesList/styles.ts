import { colors, dimensions, gridSystem } from '@foundation';

import { StyleSheet } from 'react-native';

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
  handle: {
    backgroundColor: colors.primary.blueShadesBlue_9,
    height: dimensions[1.5],
    marginTop: dimensions[2],
    width: dimensions[15],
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
