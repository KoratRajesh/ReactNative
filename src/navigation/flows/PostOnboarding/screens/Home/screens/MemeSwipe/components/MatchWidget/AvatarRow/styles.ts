import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  circle: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.breezeBlue2,
    borderColor: colors.breezeBlue4,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thickest'],
    height: dimensions[9],
    overflow: 'hidden',
  },
  circleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '100%',
    justifyContent: 'center',
    paddingRight: dimensions[7],
  },
  secondCircle: {
    position: 'absolute',
    right: 0,
    zIndex: -1,
  },
});

export default styles;
