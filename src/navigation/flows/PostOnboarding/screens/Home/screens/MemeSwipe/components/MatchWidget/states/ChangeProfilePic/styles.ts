import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1 / 1,
    width: dimensions[9],
  },
  text: { flex: 1 },
  wrapper: {
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
});

export default styles;
