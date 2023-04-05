import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  icon: {
    aspectRatio: 64 / 30,
    width: dimensions[16],
  },
  text: { flex: 1 },
});

export default styles;
