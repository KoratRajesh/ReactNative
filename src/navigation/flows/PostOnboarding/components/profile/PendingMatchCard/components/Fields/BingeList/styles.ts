import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[3] },
  image: {
    borderRadius: borderRadii['md'],
    flex: 1,
    overflow: 'hidden',
  },
  tile: {
    backgroundColor: colors.white,
    flex: 1,
  },
  tileName: { color: colors.onyx },
  tileWrapper: {
    flex: 1,
    gap: dimensions[2],
  },
  title: { color: colors.vampireBlack },
});

export default styles;
