import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  fallbackWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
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
