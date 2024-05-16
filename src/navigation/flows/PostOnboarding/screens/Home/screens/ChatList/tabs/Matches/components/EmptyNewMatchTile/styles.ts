import { Dimensions, StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    aspectRatio: 1 / 1,
    borderColor: colors._newColors.primary.yaleBlue,
    borderRadius: borderRadii['xs'],
    borderStyle: 'dashed',
    borderWidth: borderWidths['thicker'],
    width:
      (Dimensions.get('screen').width -
        2 * gridSystem.screenGrid.horizontalPadding -
        2 * gridSystem.nestedGrid.horizontalPadding -
        2 * borderWidths['normal'] -
        2 * dimensions[6]) /
      3,
  },
});

export default styles;
