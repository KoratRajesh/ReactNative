import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  rowWrapper: { flexDirection: 'row', justifyContent: 'space-between' },
  sheetWrapper: {
    flexDirection: 'column',
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
  textWrapper: { flexDirection: 'column', gap: 6 },
});

export default styles;
