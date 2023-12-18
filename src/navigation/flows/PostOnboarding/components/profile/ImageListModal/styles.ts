import { Dimensions, StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  background: { flex: 1 },
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  carouselWrapper: {
    aspectRatio: 4 / 5,
    width: '100%',
  },

  loaderWrapper: {
    left: '40%',
    position: 'absolute',
    top: '40%',
    zIndex: 3,
  },
  lottie: {
    alignSelf: 'center',
    height: dimensions[15],
    width: dimensions[15],
  },
  muteIcon: {
    bottom: 12,
    position: 'absolute',
    right: 6,
  },
  pressablePlay: {
    aspectRatio: 1,
    height: 64,
    left: Dimensions.get('screen').width / 2 - 32,
    position: 'absolute',
    top: '50%',
  },
  tileCover: { ...StyleSheet.absoluteFillObject },
  tileImage: { flex: 1 },
  tileWrapper: {
    flex: 1,
    overflow: 'hidden',
    width: Dimensions.get('screen').width,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
  },
});

export default styles;
