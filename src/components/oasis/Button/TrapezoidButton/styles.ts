import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
  },
  image: { ...StyleSheet.absoluteFillObject },
  wrapper: {
    aspectRatio: 138.5 / 76,
    width: '100%',
  },
});

export default styles;
