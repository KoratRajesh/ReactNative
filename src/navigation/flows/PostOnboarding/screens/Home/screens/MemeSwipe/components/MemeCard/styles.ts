import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  actionBar: {
    backgroundColor: colors.neumGrey1,
    padding: dimensions[4],
  },
  buttonContent: {
    alignItems: 'center',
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
