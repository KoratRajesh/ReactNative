import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  iconWrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    borderColor: colors.typography.tDisabled,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thicker'],
    justifyContent: 'center',
    width: dimensions[5],
  },
  selectedIconWrapper: {
    backgroundColor: colors.primary.yaleBlue,
    borderColor: colors.primary.yaleBlue,
  },
});

export default styles;
