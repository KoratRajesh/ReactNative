import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem, stroke } from '@foundation';

const styles = StyleSheet.create({
  deleteOptionText: { color: colors._newColors.semantics.cinnamonRed },
  divider: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_2,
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
  optionText: { color: colors._newColors.typography.vampireBlack },
  wrapper: { gap: dimensions[7] },
});

export default styles;
