import { borderRadii, colors, dimensions } from '@foundation';

import { Dimensions, StyleSheet } from 'react-native';

const bottom = 12;
const { width } = Dimensions.get('window');
const SIZE = (width - 40) / 5;
const paddingRight = SIZE + SIZE / 2 - 8;

const styles = StyleSheet.create({
  tipWrapper: {
    bottom: -bottom,
    position: 'absolute',
    right: paddingRight,
  },
  toolTipTextWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.sm,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  tooltipText: { color: colors.common.white },
  tooltipWrapper: {
    alignItems: 'flex-end',
    bottom: bottom,
    left: 20,
    position: 'absolute',
    right: 20,
    zIndex: 4,
  },
});

export default styles;
