import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    borderRadius: dimensions[5],
    flexDirection: 'column',
    gap: dimensions[5],
    padding: dimensions[5],
  },
  innerWrapper: { flexDirection: 'column', gap: dimensions[4] },
  metaText: { textAlign: 'center' },
});

export { styles };
