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
    justifyContent: 'flex-start',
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
  emptyCardWrapper: {
    flex: 1,
    gap: dimensions[4],
    justifyContent: 'flex-end',
    paddingBottom: dimensions[7],
  },
  fallbackIcon: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[10],
  },
  fallbackInfo: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  fallbackMemeSwipeInfo: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  fallbackMemeSwipeTitle: {
    color: colors.typography.blueDisabled_2,
    textAlign: 'center',
  },
  fallbackTitle: {
    color: colors.typography.blueDisabled_2,
    textAlign: 'center',
  },
  fallbackWrap: {
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  heartDivider: {
    alignSelf: 'center',
    height: 5,
    width: dimensions[30],
  },
  incognitoText: { textAlign: 'center' },
  incognitoWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: borderRadii.md,
    gap: dimensions[2],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[1],
  },
  maskIcon: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[8],
  },
  matchesIcon: {
    aspectRatio: 1,
    height: dimensions[5],
  },
  noMatchesHeaderWrapper: {
    paddingHorizontal: dimensions[5],
  },
  noMatchesWrapper: {
    flex: 1,
  },
  nudgeImage: {
    height: dimensions[40],
    width: '100%',
  },
  nudgeImageMask: {
    aspectRatio: 1,
    height: dimensions[40],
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
  topSectionBg: StyleSheet.absoluteFillObject,
  topSectionInfo: {
    color: colors.typography.onyx,
    flex: 1,
  },
  topSectionWrap: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[1],
    marginTop: dimensions[5],
    overflow: 'hidden',
    padding: dimensions[2],
  },
  turnOff: {
    color: colors.primary.blueShadesBlue_3,
  },
  turnOffWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
  },
});

export default styles;
