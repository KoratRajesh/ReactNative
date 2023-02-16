import { StyleSheet } from 'react-native';

import { borderWidths, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  doge: {
    alignSelf: 'center',
    aspectRatio: 156 / 144.5,
    height: dimensions[24],
    resizeMode: 'contain',
  },
  dogeTooltipWrapper: {
    gap: dimensions[3.5],
    transform: [{ translateY: dimensions[3] }],
    width: '100%',
    zIndex: 1,
  },
  shadowBox: {
    borderWidth: borderWidths.normal,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[8],
  },
  tooltipWrapper: { alignItems: 'center' },
});

export default styles;
