import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  arrow: {
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopColor: colors.common.white,
    borderTopWidth: 10,
    bottom: -10,
    position: 'absolute',
  },
  backdrop: StyleSheet.absoluteFillObject,
  overlay: {
    flex: 1,
  },
  tooltip: {
    bottom: -12,
    height: 14,
    position: 'absolute',
    width: 16,
  },
  tooltipContainer: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.md,
    gap: 2,
    maxWidth: 220,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
    position: 'absolute',
  },
});

export default styles;
