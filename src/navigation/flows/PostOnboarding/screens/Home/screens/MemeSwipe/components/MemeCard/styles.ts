import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  actionBar: {
    backgroundColor: colors.blurHashPlaceholder,
    bottom: dimensions[4],
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'flex-end',
    position: 'absolute',
    right: dimensions[4],
    zIndex: 1,
  },
});

export default styles;
