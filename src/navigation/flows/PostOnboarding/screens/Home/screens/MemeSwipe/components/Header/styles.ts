import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    width: '100%',
  },
  headerIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[4.5],
  },
  headerText: { flex: 1 },
});

export default styles;
