import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: dimensions[8],
    position: 'relative',
  },
  rainbow: {
    aspectRatio: 375 / 449,
    width: '100%',
  },
  rainbowWrapper: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
