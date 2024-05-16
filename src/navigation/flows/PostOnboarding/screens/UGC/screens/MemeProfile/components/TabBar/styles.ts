import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  borderStyles: {
    borderBottomColor: colors._newColors.primary.yaleBlue,
    borderBottomWidth: 3,
  },
  divider: { backgroundColor: colors.dividerColor, height: 24, width: 2 },
  item: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 20,
    paddingBottom: 8,
  },
  tabText: {
    color: colors._newColors.primary.yaleBlue,
  },
  wrapper: {
    borderBottomColor: colors.dividerColor,
    borderBottomWidth: 1,
    borderTopColor: colors.dividerColor,
    borderTopWidth: 1,
    flexDirection: 'row',
  },
});

export default styles;
