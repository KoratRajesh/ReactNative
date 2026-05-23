import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bullet: { borderRadius: 6, height: 6, overflow: 'hidden' },
  bulletsWrap: {
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
    top: -6,
  },
  cardWrapper: {
    flex: 1,
    gap: dimensions[4],
    justifyContent: 'flex-end',
    paddingBottom: dimensions[7],
  },
  emptyCardInside: {
    alignItems: 'center',
    gap: dimensions[3],
  },
  emptyCardTitle: {
    color: colors.typography.vampireBlack,
    marginBottom: dimensions[2],
    textAlign: 'center',
  },
  emptyCardWrap: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: 24,
    flex: 1,
    gap: dimensions[4],
    marginHorizontal: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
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
    paddingHorizontal: dimensions[5],
  },
  nudgeImage: {
    height: 152,
    width: '100%',
  },
  nudgeImageMask: {
    aspectRatio: 1,
    height: dimensions[38],
    position: 'absolute',
  },
  nudgeMaskWrap: {
    alignItems: 'center',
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
    marginTop: dimensions[3],
    overflow: 'hidden',
    padding: dimensions[2],
  },
});

export default styles;
