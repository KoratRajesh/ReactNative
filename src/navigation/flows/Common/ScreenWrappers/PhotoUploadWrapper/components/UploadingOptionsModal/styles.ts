import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[3],
  },
  cardIconWrap: {
    aspectRatio: 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    padding: dimensions[2.5],
  },
  cardInfo: {
    flex: 1,
    gap: dimensions[2],
  },
  cardSubTitle: { color: colors.typography.onyx },
  cardTitle: { color: colors.typography.vampireBlack },
  cardTitleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  cardWrap: {
    borderRadius: borderRadii.md + 1,
    flex: 1,
    overflow: 'hidden',
    padding: 1.2,
  },
  gradientBg: StyleSheet.absoluteFillObject,
  newTag: {
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    height: dimensions[4],
    justifyContent: 'center',
    paddingHorizontal: dimensions[1],
  },
  wrapper: {
    gap: dimensions[5],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[2],
  },
});
