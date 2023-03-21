import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  bottomSheetContent: {
    alignItems: 'center',
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingVertical: dimensions[3],
  },
  bottomSheetText: {
    color: colors.vampireBlack,
    textAlign: 'center',
  },
  infoIconWrapper: {
    aspectRatio: 1,
    backgroundColor: colors.white,
    borderRadius: borderRadii['full'],
    width: dimensions[3],
  },
  schmoozeIcon: {
    aspectRatio: 1 / 1,
    width: dimensions[4],
  },
  schmoozedYouBadge: {
    aspectRatio: 1 / 1,
    height: dimensions[25],
  },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.aquamarineGreen,
    borderRadius: borderRadii['lg'],
    flexDirection: 'row',
    gap: dimensions[1.5],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
});

export default styles;
