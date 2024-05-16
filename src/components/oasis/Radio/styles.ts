import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  dot: {
    backgroundColor: colors._newColors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    height: dimensions[2.5],
    width: dimensions[2.5],
  },
  wrapper: {
    alignItems: 'center',
    borderColor: colors._newColors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thicker,
    height: dimensions[5],
    justifyContent: 'center',
    width: dimensions[5],
  },
});

export default styles;
