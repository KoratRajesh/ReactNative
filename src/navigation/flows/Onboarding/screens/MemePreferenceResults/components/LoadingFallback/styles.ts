import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  lottie: {
    aspectRatio: 1 / 1,
    width: '100%',
  },
  text: { textAlign: 'center' },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[2],
    justifyContent: 'center',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'relative',
  },
});

export default styles;
