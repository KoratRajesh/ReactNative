import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[3] },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['md'],
    overflow: 'hidden',
  },
  tile: {
    backgroundColor: colors.white,
    flex: 1,
  },
  title: { color: colors.onyx },
});

export default styles;
