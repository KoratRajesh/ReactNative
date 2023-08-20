import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  background: { flex: 1 },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    opacity: 0.9,
  },
  gradient: {
    alignItems: 'flex-start',
    borderBottomLeftRadius: dimensions[5],
    borderBottomRightRadius: dimensions[5],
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
    overflow: 'visible',
    width: '100%',
    zIndex: 2,
  },
});

export default styles;
