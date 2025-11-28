import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  badgeTitle: {
    color: colors.background.tidalGreen,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 1.5,
  },
  card: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[3],
  },
  cardIconWrap: {
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    padding: dimensions[2.5],
  },
  cardInfo: {
    flex: 1,
    gap: dimensions[2],
  },
  cardInsideWrap: {
    borderRadius: borderRadii.md + 1,
    flex: 1,
    overflow: 'hidden',
    padding: 1.2,
  },
  cardSubTitle: { color: colors.typography.onyx },
  cardTitle: { color: colors.typography.vampireBlack },
  cardTitleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  cardWrap: {
    flex: 1,
  },
  gradientBg: StyleSheet.absoluteFillObject,
  newTag: {
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    height: dimensions[4],
    justifyContent: 'center',
    paddingHorizontal: dimensions[1],
  },
  newTagText: { color: colors.background.tidalGreen },
  tileLeftIcon: {
    aspectRatio: 1,
    height: 24,
  },
  topBadge: {
    borderTopLeftRadius: borderRadii.lg,
    borderTopRightRadius: borderRadii.lg,
    flexDirection: 'row',
    gap: dimensions[1.5],
    height: dimensions[11],
    justifyContent: 'center',
    left: 0,
    overflow: 'hidden',
    paddingTop: 5,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  wrapper: {
    gap: dimensions[5],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[2],
  },
});
