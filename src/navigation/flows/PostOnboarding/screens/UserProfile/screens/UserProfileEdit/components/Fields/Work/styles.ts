import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem, stroke } from '@foundation';

const styles = StyleSheet.create({
  bottomSheet: {
    gap: dimensions[6],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[2.5],
  },
  bottomSheetBodyWrapper: {
    position: 'relative',
    width: '100%',
  },
  bottomSheetContent: {
    alignItems: 'center',
    gap: dimensions[4],
    width: '100%',
  },
  bottomSheetFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    width: '100%',
  },
  deleteOptionText: { color: colors.semantics.cinnamonRed },
  divider: {
    backgroundColor: colors.monoVariants.chillGrey_2,
    height: stroke['md'],
  },
  menu: {
    paddingBottom: dimensions[3],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[2],
  },
  menuOption: {
    alignItems: 'center',
    paddingVertical: dimensions[4],
  },
  optionText: { color: colors.typography.vampireBlack },
  wrapper: { gap: dimensions[7] },
});

export default styles;
