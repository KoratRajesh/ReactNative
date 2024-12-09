import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingVertical: 4,
  },
  index: {
    color: colors.primary.blueShadesBlue_4,
    fontWeight: 'bold',
    marginRight: 8,
  },
  info1: {
    color: colors.primary.blueShadesBlue_4,
  },
  info2: {
    color: colors.typography.onyx,
  },
  listWrapper: { gap: 20, marginBottom: dimensions[4] },
  row: {
    alignItems: 'flex-start',
    flexDirection: 'row',
  },
  text: {
    flex: 1,
  },
  wrapper: {
    gap: 24,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
});

export default styles;
