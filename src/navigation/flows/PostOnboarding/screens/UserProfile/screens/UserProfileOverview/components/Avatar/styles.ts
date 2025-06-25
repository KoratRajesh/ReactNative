import { StyleSheet } from 'react-native';

import { borderRadii, colors } from '@foundation';

const styles = StyleSheet.create({
  circleWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    justifyContent: 'center',
    position: 'relative',
  },
  editIconWrapper: {
    position: 'absolute',
    right: 6,
    top: 12,
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  imageTile: {
    alignItems: 'center',
    alignSelf: 'center',
    gap: 8,
  },
  imageWrapper: {
    aspectRatio: 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
  },
  percentRing: StyleSheet.absoluteFillObject,
  tagWrapper: {
    bottom: 0,
    position: 'absolute',
  },
});

export default styles;
