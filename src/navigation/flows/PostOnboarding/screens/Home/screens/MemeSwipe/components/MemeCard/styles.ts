import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  actionBar: {
    backgroundColor: colors.transparent,
    bottom: dimensions[4],
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'flex-end',
    left: dimensions[4],
    position: 'absolute',
    zIndex: 1,
  },
});

export default styles;
