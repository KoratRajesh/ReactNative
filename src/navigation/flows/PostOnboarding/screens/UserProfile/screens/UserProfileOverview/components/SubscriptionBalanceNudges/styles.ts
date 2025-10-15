import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  newColors,
} from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  boostIcon1: {
    aspectRatio: 1,
    borderColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    width: dimensions[6],
  },
  boostIcon2: {
    aspectRatio: 1,
    borderColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    left: -6,
    width: dimensions[6],
  },
  chipGradient: {
    borderBottomLeftRadius: borderRadii.md,
    borderTopLeftRadius: borderRadii.md,
    justifyContent: 'center',
    width: 38,
    zIndex: -1,
  },
  chipInfo: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
    left: 4,
    transform: [{ rotate: `-90deg` }],
  },
  chipText: {
    color: colors.greenShades.gShadesGreen_9,
    textAlign: 'center',
  },
  chipTextColor: { color: colors.primary.yaleBlue },
  chipWrap: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderColor: colors.divider.dividerGreenDiv,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[2],
  },
  chipsWrapper: {
    gap: dimensions[3],
    marginTop: 'auto',
    paddingHorizontal: dimensions[3],
  },
  icon: {
    aspectRatio: 1,
    width: dimensions[6],
  },
  listView: { gap: dimensions[4], paddingHorizontal: dimensions[5] },
  managePremium: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    paddingVertical: dimensions[2],
  },
  managePremiumWrap: {
    alignItems: 'center',
  },
  nudgeCard: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.md,
    gap: dimensions[4],
    paddingVertical: dimensions[3],
  },
  offerText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  premiumChip: { alignItems: 'center', flexDirection: 'row', gap: 2 },
  premiumChipWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.background.arcticBlue,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: 8,
    height: dimensions[8],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
  },
  premiumImage: { aspectRatio: 1, width: 16 },
  premiumText: {
    color: colors.primary.yaleBlue,
  },
  productChipWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderColor: newColors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: 6,
    height: dimensions[8],
    paddingHorizontal: dimensions[2],
  },
  purchasedInfoWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    marginHorizontal: dimensions[5],
    padding: dimensions[2],
  },
  scrollWrapper: {
    gap: dimensions[2],
  },
  title: {
    color: colors.typography.vampireBlack,
    paddingLeft: dimensions[5],
  },
  twoXicon: {
    height: dimensions[6],
    width: dimensions[7.5],
  },
  wrapper: {
    gap: dimensions[7],
    paddingTop: dimensions[6],
  },
});

export default styles;
