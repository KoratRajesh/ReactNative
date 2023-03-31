import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1 / 1,
    height: dimensions[19],
  },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    justifyContent: 'center',
    paddingVertical: dimensions[10],
  },
});

export default styles;
