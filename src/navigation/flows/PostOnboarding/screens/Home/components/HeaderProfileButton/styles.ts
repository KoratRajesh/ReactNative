import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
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
    backgroundColor: colors._newColors.others.fluorescentYellow,
    borderColor: BORDER_COLOR,
    borderRadius: 14,
    borderWidth: 1.2,
    bottom: 1,
    height: 16,
    left: 0,
    position: 'absolute',
    shadowColor: colors._newColors.others.fluorescentYellow,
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
    backgroundColor: colors._newColors.others.fluorescentYellow,
    borderColor: BORDER_COLOR,
    borderRadius: 14,
    borderWidth: 1.2,
    height: 16,
    shadowColor: colors._newColors.others.fluorescentYellow,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    width: 36,
  },
});

export default styles;
