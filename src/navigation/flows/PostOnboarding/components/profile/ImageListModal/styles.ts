import { Dimensions, StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

const bg_color = 'rgba(0,0,0,0.40)';

const styles = StyleSheet.create({
  background: {
    backgroundColor: colors.black + convertBase100ToHex(80),
    flex: 1,
  },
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
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    bottom: 12,
    height: dimensions[11],
    justifyContent: 'center',
    position: 'absolute',
    right: 6,
    // zIndex: 2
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
