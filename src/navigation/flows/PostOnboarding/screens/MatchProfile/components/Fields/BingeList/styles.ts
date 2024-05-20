import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { flex: 1, gap: dimensions[3] },
  image: {
    borderRadius: borderRadii['md'],
    flex: 1,
    overflow: 'hidden',
  },
  tile: {
    height: dimensions[40],
    marginRight: dimensions[3],
    width: 115,
  },
  tileName: { color: colors._newColors.typography.onyx },
  tileWrapper: {
    flex: 1,
    gap: dimensions[2],
  },
  title: { color: colors._newColors.typography.vampireBlack },
  wrapperStyles: { height: dimensions[40] },
});

export default styles;
