import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[3] },
  coverImage: { ...StyleSheet.absoluteFillObject },
  image: {
    borderRadius: borderRadii['md'],
    flex: 1,
    overflow: 'hidden',
  },
  tile: {
    backgroundColor: colors.white,
    height: '100%',
    position: 'relative',
  },
  title: { color: colors.vampireBlack },
});

export default styles;
