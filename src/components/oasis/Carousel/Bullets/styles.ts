import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bullet: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  lgWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1.5],
  },
  smWrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
});

export default styles;
