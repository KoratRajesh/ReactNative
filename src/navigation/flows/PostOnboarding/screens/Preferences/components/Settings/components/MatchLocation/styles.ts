import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  border: {
    borderColor: colors.common.white,
    borderRadius: borderRadii.md,
    borderTopWidth: 0,
    borderWidth: 1,
  },
  gradientBg: StyleSheet.absoluteFillObject,
  headerInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
  },
  insideWrap: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.md,
    gap: dimensions[3],
    padding: dimensions[4],
  },
  locationIcon: {
    aspectRatio: 1,
    height: dimensions[5],
  },
  locationName: { color: colors.primary.yaleBlue, flexShrink: 1 },
  locationWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: dimensions[2],
  },
  matchLocationHeader: {
    flexDirection: 'row',
    gap: dimensions[2],
    marginRight: dimensions[3],
  },
  nudgeText: {
    color: colors.background.tidalGreen,
    height: dimensions[8],
    letterSpacing: 1,
    paddingLeft: 4,
  },
  nudgeTextWrap: {
    flexDirection: 'row',
    gap: dimensions[2],
    position: 'absolute',
    top: 20,
  },
  nudgeWrapper: {
    alignItems: 'center',
    borderBottomLeftRadius: borderRadii.md,
    borderBottomRightRadius: borderRadii.md,
    bottom: 0,
    height: dimensions[11],
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    right: 0,
  },
  wrapper: {
    paddingBottom: dimensions[8],
  },
});

export default styles;
