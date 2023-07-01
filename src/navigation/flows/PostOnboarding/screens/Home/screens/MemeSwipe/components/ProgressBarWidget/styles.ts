import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bar: {
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.zero,
    height: '100%',
    left: 0,
    position: 'absolute',
    top: 0,
    width: 0,
  },
  emptyBar: {
    backgroundColor: colors.white,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.zero,
    height: '100%',
  },
  wrapper: {
    borderRadius: borderRadii.sm,
    flex: 1,
    height: dimensions[1.5],
    maxHeight: dimensions[1.5],
    overflow: 'hidden',
    position: 'relative',
  },
});

export default styles;
