import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  rowList: { gap: dimensions[3] },
  tileWrapper: { flex: 1 },
  wrapper: { gap: dimensions[4] },
});

export default styles;
