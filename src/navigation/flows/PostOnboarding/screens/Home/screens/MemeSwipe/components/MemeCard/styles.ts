import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  actionBar: {
    backgroundColor: colors.transparent,
    bottom: dimensions[4],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    position: 'absolute',
    width: '100%',
    zIndex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
});

export default styles;
