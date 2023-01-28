import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  lgWrapper: { height: dimensions[10] },
  mdWrapper: { height: dimensions[8] },
  shadowView: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  smWrapper: { height: dimensions[6] },
  wrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    height: dimensions[10],
    justifyContent: 'center',
  },
});

export default styles;
