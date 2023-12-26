import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  circle: {
    aspectRatio: 1 / 1,
    borderColor: colors.paleBlue,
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
  innerCircle: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    overflow: 'hidden',
    width: '100%',
  },
  plusSignWrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    justifyContent: 'center',
  },
});

export default styles;
