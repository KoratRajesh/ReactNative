import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  actionBar: {
    bottom: dimensions[4],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[4],
    position: 'absolute',
    width: '100%',
    zIndex: 1,
  },
  actionButtons: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
});

export default styles;
