import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
  image: {
    aspectRatio: 72 / 74,
    height: dimensions[19],
  },
  label: {
    color: colors.onyx,
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[8],
    paddingVertical: dimensions[2],
  },
});

export default styles;
