import { StyleSheet } from 'react-native';

import { borderRadii, colors, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: borderRadii.lg,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
});

export default styles;
