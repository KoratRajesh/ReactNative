import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  circleWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    justifyContent: 'center',
    position: 'relative',
  },
  completedText: {
    color: colors.primary.yaleBlue,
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
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.others.blueL3,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    bottom: 0,
    paddingHorizontal: dimensions[2],
    position: 'absolute',
  },
});

export default styles;
