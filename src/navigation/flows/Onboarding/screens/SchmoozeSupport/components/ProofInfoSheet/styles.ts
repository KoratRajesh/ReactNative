import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
  },
  index: {
    color: colors.typography.onyx,
  },
  info1: {
    color: colors.typography.onyx,
  },
  listWrapper: { gap: dimensions[1] },
  row: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  text: {
    flex: 1,
  },
  wrapper: {
    gap: dimensions[4],
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
});

export default styles;
