import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  circle: {
    aspectRatio: 1 / 1,
    borderColor: colors.breezeBlue5,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thickest'],
    overflow: 'hidden',
    width: dimensions[11],
  },
  circleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '100%',
    justifyContent: 'center',
  },
  firstCircle: {
    transform: [{ translateX: dimensions[2] }],
    zIndex: 1,
  },
  innerCircle: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    overflow: 'hidden',
    width: '100%',
  },
  secondCircle: {
    position: 'absolute',
    right: 0,
    zIndex: -1,
  },
});

export default styles;
