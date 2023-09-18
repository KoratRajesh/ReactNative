import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const COLOR = '#FFFC00';
const BORDER_COLOR = '#B8B608';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[9],
  },
  percentWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: COLOR,
    borderColor: BORDER_COLOR,
    borderRadius: 14,
    borderWidth: 1.2,
    bottom: 2,
    height: 16,
    left: 0,
    position: 'absolute',
    shadowColor: COLOR,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    width: 36,
  },
  pressablePercentWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: COLOR,
    borderColor: BORDER_COLOR,
    borderRadius: 14,
    borderWidth: 1.2,
    height: 16,
    shadowColor: COLOR,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    width: 36,
  },
});

export default styles;
