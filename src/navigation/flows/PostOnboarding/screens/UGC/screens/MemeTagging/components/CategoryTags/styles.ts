import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addChip: { maxWidth: dimensions[22] },
  chipWrapper: { flexDirection: 'row', flexWrap: 'wrap', gap: dimensions[3] },
  wrapper: {
    gap: dimensions[5],
  },
});

export default styles;
