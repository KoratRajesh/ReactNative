import { StyleSheet } from 'react-native';

import { borderRadii, stroke } from '@foundation';

const styles = StyleSheet.create({
  bullet: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    borderWidth: stroke.lg,
  },
});

export default styles;
