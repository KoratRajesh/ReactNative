import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.lg,
    borderWidth: 1.2,
    gap: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
});

export default styles;
