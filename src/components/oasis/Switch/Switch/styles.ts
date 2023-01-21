import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  thumb: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.pompeiiGrey,
    borderColor: colors.vampireBlack,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thick,
    width: dimensions[5],
  },
});

export default styles;
