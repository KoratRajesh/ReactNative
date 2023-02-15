import { StyleSheet } from 'react-native';

import { borderRadii, dimensions, stroke } from '@foundation';

const styles = StyleSheet.create({
  bullet: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    borderWidth: stroke.lg,
  },
  lgWrapper: {
    flexDirection: 'row',
    gap: dimensions[1.5],
  },
  smWrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
});

export default styles;
