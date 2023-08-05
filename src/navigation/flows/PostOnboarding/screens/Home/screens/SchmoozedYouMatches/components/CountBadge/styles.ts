import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  bottomSheetContent: {
    alignItems: 'center',
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingVertical: dimensions[3],
  },
  bottomSheetDescription: {
    color: colors.onyx,
    textAlign: 'center',
  },
  bottomSheetTextWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    justifyContent: 'center',
  },
  iconWrapper: {
    backgroundColor: colors.white,
    borderRadius: borderRadii['full'],
  },
  schmoozedYouBadge: {
    aspectRatio: 1 / 1,
    height: dimensions[25],
    transform: [{ scaleY: -1 }],
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadii['lg'],
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[1],
    width: '100%',
  },
});

export default styles;
