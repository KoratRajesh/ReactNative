import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  genderSection: { gap: dimensions[5] },

  title: {
    color: colors.typography.vampireBlack,
    textAlign: 'left',
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['lg'],
    borderWidth: 1.2,
    gap: dimensions[6],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[6],
  },
});

export default styles;
