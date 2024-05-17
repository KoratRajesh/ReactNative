import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  iconWrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    borderColor: colors._newColors.typography.tDisabled,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thicker'],
    justifyContent: 'center',
    width: dimensions[5],
  },
  selectedIconWrapper: {
    backgroundColor: colors._newColors.primary.yaleBlue,
    borderColor: colors._newColors.primary.yaleBlue,
  },
});

export default styles;
