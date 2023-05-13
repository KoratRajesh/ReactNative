import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  buttonContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  iconButtonWrapper: { aspectRatio: 1 / 1 },
  iconWrapper: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
});

export default styles;
