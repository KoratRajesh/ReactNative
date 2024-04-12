import { Dimensions, StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';
const screenHeight = Dimensions.get('screen').height;

const styles = StyleSheet.create({
  emptyWrapper: {
    gap: 16,
    height: screenHeight / 2,
    justifyContent: 'center',
  },
  fallbackWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
  },
  image: {
    aspectRatio: 1,
    height: 40,
  },
  noMatchesText: {
    color: colors.mediumGray,
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[1],
  },
});

export default styles;
