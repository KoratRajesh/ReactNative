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
    gap: dimensions[5],
    padding: dimensions[3],
  },
  premiumChipWrap: {
    alignItems: 'center',
    backgroundColor: colors.background.arcticBlue,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    padding: 8,
  },
  premiumIcon: {
    aspectRatio: 1,
    width: 22,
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
    justifyContent: 'center',
    padding: dimensions[2],
  },
  purchasedInfoWrap: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    marginHorizontal: dimensions[5],
    padding: dimensions[2],
  },
  scrollWrapper: {
    gap: dimensions[2],
    paddingLeft: 12,
    paddingRight: 12,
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
    gap: dimensions[3],
    paddingTop: dimensions[6],
  },
});

export default styles;
