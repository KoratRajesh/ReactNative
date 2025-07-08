import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  checkbox: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: { gap: dimensions[4] },
});

export default styles;
