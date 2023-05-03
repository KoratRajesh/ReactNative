import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.normal,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
});

export default styles;
