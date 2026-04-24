import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bullet: { aspectRatio: 1, borderRadius: 5, overflow: 'hidden' },
  bulletsWrap: {
    alignContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
  },
  cardWrapper: {
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
  },
  emptyCardInside: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[3],
  },
  emptyCardTitle: {
    color: colors.typography.vampireBlack,
    marginBottom: dimensions[2],
    textAlign: 'center',
  },
  emptyCardWrap: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: borderRadii['1.5xl'],
    flex: 1,
    gap: dimensions[5],
    marginHorizontal: dimensions[5],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[5],
  },
  fallbackIcon: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[8],
  },
  fallbackInfo: {
    color: colors.typography.blueDisabled_2,
    textAlign: 'center',
  },
  fallbackMemeSwipeInfo: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  fallbackWrap: {
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'center',
  },
  heartDivider: {
    alignSelf: 'center',
    height: 5,
    width: dimensions[30],
  },
  matchesIcon: {
    aspectRatio: 1,
    borderRadius: borderRadii.xs,
    height: dimensions[10],
  },
  noMatchesWrapper: {
    flex: 1,
    paddingBottom: dimensions[14],
    paddingHorizontal: dimensions[5],
  },
  nudgeImage: {
    height: dimensions[40],
    width: '100%',
  },
  nudgeImageMask: {
    aspectRatio: 1,
    height: dimensions[38],
    position: 'absolute',
  },
  nudgeMaskWrap: {
    alignItems: 'center',
    height: 160,
  },
  overlayButton: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: '100%',
    position: 'absolute',
  },
  redDotInside: {
    backgroundColor: colors.semantics.cinnamonRed,
    borderRadius: borderRadii.full,
    flex: 1,
  },
  redDotWrap: {
    aspectRatio: 1,
    backgroundColor: colors.background.arcticBlue,
    borderRadius: borderRadii.full,
    height: dimensions[3],
    padding: 1.5,
    position: 'absolute',
    right: -4,
    top: -4,
  },
  topSectionBg: StyleSheet.absoluteFillObject,
  topSectionInfo: {
    color: colors.typography.onyx,
  },
  topSectionTitle: {
    color: colors.typography.vampireBlack,
  },
  topSectionWrap: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    overflow: 'hidden',
    padding: dimensions[2],
  },
});

export default styles;
