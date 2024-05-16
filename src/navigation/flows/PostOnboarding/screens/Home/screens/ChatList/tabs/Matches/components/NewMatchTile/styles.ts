import { Dimensions, StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const CHIP_COLOR = '#CDEBF6';
const DURATION_COLOR = '#14779A';

const styles = StyleSheet.create({
  duration: { color: DURATION_COLOR },
  durationWrapper: {
    alignSelf: 'center',
    backgroundColor: CHIP_COLOR,
    borderColor: colors._newColors.common.white,
    borderRadius: borderRadii['sm'],
    borderWidth: borderWidths['thicker'],
    paddingHorizontal: dimensions[1],
    paddingVertical: dimensions[0.5] / 2,
    position: 'absolute',
    top: '100%',
    transform: [{ translateY: dimensions[1] }],
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: (borderRadii['sm'] * 3) / 4,
    flex: 1,
  },
  innerWrapper: {
    aspectRatio: 1 / 1,
    padding: dimensions[2],
    width:
      (Dimensions.get('screen').width -
        2 * gridSystem.screenGrid.horizontalPadding -
        2 * gridSystem.nestedGrid.horizontalPadding -
        2 * borderWidths['normal'] -
        2 * dimensions[6]) /
      3,
  },
  ringWrapper: { ...StyleSheet.absoluteFillObject },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[3],
  },
});

export default styles;
