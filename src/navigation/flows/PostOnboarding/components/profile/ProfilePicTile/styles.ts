import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  gradient: {
    alignItems: 'flex-start',
    bottom: 0,
    left: 0,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[8],
    position: 'absolute',
    right: 0,
  },
  image: { aspectRatio: 3 / 4, borderRadius: dimensions[5] },
  imageFallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.darkBlueExtraLight,
  },
  wrapper: {
    borderRadius: dimensions[5],
    overflow: 'hidden',
    width: '100%',
    zIndex: 2,
  },
});

export default styles;
