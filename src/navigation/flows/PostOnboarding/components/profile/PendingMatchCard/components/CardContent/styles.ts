import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  fieldIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[4],
  },
  wrapper: {
    gap: dimensions[9],
    marginTop: 12,
  },
});

export default styles;
