import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    backgroundColor: colors.red,
    borderRadius: dimensions[3],
    height: 400,
  },
  contentWrapper: { gap: dimensions[3] },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['md'],
    overflow: 'hidden',
  },
  paginationStyles: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    position: 'absolute',
    top: 12,
  },
  tile: {
    backgroundColor: colors._newColors.common.white,
    flex: 1,
  },
  title: { color: colors._newColors.typography.vampireBlack },
});

export default styles;
