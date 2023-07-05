import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  background: { flex: 1 },
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  carouselWrapper: {
    aspectRatio: 4 / 5,
    width: '100%',
  },
  tileCover: { ...StyleSheet.absoluteFillObject },
  tileImage: { flex: 1 },
  tileWrapper: {
    flex: 1,
    overflow: 'hidden',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
  },
});

export default styles;
