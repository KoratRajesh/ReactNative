import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  experimentalWrapper: { borderWidth: borderWidths['zero'] },
  thumbWrapper: {
    aspectRatio: 1 / 1,
    width: dimensions[5],
  },
  wrapper: {
    borderColor: colors.vampireBlack,
    borderRadius: borderRadii['2xl'],
    borderWidth: borderWidths.thicker,
    height: dimensions[8],
    justifyContent: 'center',
    padding: dimensions[1],
    width: dimensions[14],
  },
});

export default styles;
