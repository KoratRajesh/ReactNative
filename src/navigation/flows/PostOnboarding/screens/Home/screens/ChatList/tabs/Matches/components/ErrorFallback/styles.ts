import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
  image: {
    aspectRatio: 86 / 64,
    height: dimensions[18],
  },
  label: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[7],
  },
});

export default styles;
