import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[7],
  },
});

export default styles;
