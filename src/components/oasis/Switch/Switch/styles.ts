import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  experimentalSelectedThumb: {
    borderColor: colors._newColors.primary.yaleBlue,
  },
  experimentalUnselectedThumb: {
    borderColor: colors._newColors.typography.tDisabled,
  },
  thumb: {
    aspectRatio: 1 / 1,
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.typography.vampireBlack,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thick,
    width: dimensions[5],
  },
});

export default styles;
