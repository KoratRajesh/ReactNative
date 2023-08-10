import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  lottie: {
    alignSelf: 'center',
  },
  text: { textAlign: 'center' },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
