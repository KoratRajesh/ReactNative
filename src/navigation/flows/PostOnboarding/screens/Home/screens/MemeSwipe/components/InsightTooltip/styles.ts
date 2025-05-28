import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const bottom = 12;

const styles = StyleSheet.create({
  tipWrapper: { bottom: -bottom, position: 'absolute', right: 40 },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.sm,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  tooltipText: { color: colors.common.white },
  tooltipWrapper: {
    bottom: bottom,
    left: 16,
    position: 'absolute',
    zIndex: 4,
  },
});

export default styles;
