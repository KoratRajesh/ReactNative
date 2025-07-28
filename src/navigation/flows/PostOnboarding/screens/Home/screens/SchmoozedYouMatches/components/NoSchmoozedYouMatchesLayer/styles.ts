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
    justifyContent: 'center',
  },
  emptyCardInside: {
    alignItems: 'center',
    gap: dimensions[4],
  },
  emptyCardTitle: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  emptyCardWrap: {
    flex: 1,
    gap: dimensions[6],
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
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  fallbackWrap: {
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
    paddingHorizontal: dimensions[10],
  },
  heartDivider: {
    alignSelf: 'center',
    height: 5,
    width: dimensions[30],
  },
  matchesIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  noMatchesWrapper: {
    flex: 1,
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
  topSectionBg: StyleSheet.absoluteFillObject,
  topSectionInfo: {
    color: colors.typography.onyx,
  },
  topSectionWrap: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    marginTop: dimensions[5],
    overflow: 'hidden',
    padding: dimensions[2],
  },
});

export default styles;
