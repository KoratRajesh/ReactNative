import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  infoWrapper: { flexDirection: 'row', flex: 1, gap: dimensions[3] },
  title: { textAlign: 'center' },
  wrapper: {
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[1],
  },
});

export default styles;
