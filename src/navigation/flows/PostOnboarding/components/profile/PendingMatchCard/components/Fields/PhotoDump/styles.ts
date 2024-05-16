import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[3] },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: 0,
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
});

export default styles;
