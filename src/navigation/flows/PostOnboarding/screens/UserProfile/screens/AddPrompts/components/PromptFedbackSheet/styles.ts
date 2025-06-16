import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  item: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  itemBottomPadding: {
    paddingBottom: 12,
  },
  itemText: {
    color: colors.typography.onyx,
  },
  itemTopPadding: {
    paddingTop: 12,
  },
  selectedItemText: {
    color: colors.primary.yaleBlue,
  },
  wrapper: {
    gap: 32,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});

export default styles;
