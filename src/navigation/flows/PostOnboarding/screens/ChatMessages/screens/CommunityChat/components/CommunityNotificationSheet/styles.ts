import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    paddingVertical: dimensions[4],
  },
  option: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  text: { flex: 1 },
  wrapper: {
    gap: 20,
    padding: 20,
  },
});

export default styles;
