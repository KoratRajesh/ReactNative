import { StyleSheet } from 'react-native';

import { gridSystem } from '@foundation';

const styles = StyleSheet.create({
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  lottie: {
    aspectRatio: 1,
  },
  text: { textAlign: 'center' },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
