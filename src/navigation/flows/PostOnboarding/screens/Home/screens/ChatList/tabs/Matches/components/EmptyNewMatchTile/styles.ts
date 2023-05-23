import { Dimensions, StyleSheet } from 'react-native';

import { borderRadii, borderWidths, dimensions, gridSystem } from '@foundation';

const COLOR = '#1576B8';

const styles = StyleSheet.create({
  wrapper: {
    aspectRatio: 1 / 1,
    borderColor: COLOR,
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
