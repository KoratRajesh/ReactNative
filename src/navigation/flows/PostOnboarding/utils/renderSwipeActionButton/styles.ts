import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  background: {
    bottom: 0,
    left: '-100%',
    position: 'absolute',
    right: '100%',
    top: 0,
  },
  innerWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
  },
  wrapper: {
    height: '100%',
    width: dimensions[25],
  },
});

export default styles;
