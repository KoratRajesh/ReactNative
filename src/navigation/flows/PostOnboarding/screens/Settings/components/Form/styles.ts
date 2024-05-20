import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  genderSection: { gap: dimensions[5] },

  title: {
    color: colors._newColors.typography.vampireBlack,
    textAlign: 'left',
  },
  wrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['lg'],
    gap: dimensions[6],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[6],
  },
});

export default styles;
