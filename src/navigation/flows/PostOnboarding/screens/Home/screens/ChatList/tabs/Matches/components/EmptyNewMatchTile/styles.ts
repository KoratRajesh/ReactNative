import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    aspectRatio: 1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderStyle: 'dashed',
    borderWidth: borderWidths['thicker'],
    width: dimensions[18],
  },
});

export default styles;
