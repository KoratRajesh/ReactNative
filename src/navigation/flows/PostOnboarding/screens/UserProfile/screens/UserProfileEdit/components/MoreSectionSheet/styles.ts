import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    textAlign: 'center',
  },
  headerWrapper: {
    gap: dimensions[2],
  },
  listWrapper: { gap: 20, marginBottom: dimensions[2] },
  subtitle: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  tile: { flexDirection: 'row', gap: dimensions[3] },
  wrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[1],
  },
});

export default styles;
