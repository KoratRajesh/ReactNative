import { StyleSheet } from 'react-native';

import { borderRadii, dimensions, stroke } from '@foundation';

const styles = StyleSheet.create({
  bullet: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    borderWidth: stroke.lg,
    height: dimensions[2.5],
  },
});

export default styles;
