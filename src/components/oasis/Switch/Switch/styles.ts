import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  experimentalSelectedThumb: {
    borderColor: colors.primary.yaleBlue,
  },
  experimentalUnselectedThumb: {
    borderColor: colors.typography.tDisabled,
  },
  thumb: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.common.white,
    borderColor: colors.typography.vampireBlack,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thick,
    width: dimensions[5],
  },
});

export default styles;
