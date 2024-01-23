import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    borderRadius: dimensions[5],
    flexDirection: 'column',
    gap: dimensions[5],
    marginBottom: 24,
    padding: dimensions[4],
  },
  innerWrapper: { flexDirection: 'column', gap: dimensions[3] },
  metaText: { textAlign: 'center' },
});

export { styles };
