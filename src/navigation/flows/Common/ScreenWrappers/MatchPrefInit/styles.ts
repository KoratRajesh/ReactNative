import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 12,
    position: 'absolute',
    right: 0,
  },
  gif: { flex: 1 },
  innerWrapper: {
    flex: 1,
    gap: dimensions[8],
    justifyContent: 'center',
    marginBottom: 24,
  },
  videoWrapper: {
    aspectRatio: 1 / 1,
    backgroundColor: colors._newColors.common.white,
    overflow: 'hidden',
    width: '100%',
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export { styles };
