import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  borderStyles: {
    borderBottomColor: colors.primary.yaleBlue,
    borderBottomWidth: 3,
  },
  divider: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: 24,
    width: 2,
  },
  item: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 20,
    paddingBottom: 8,
  },
  tabText: {
    color: colors.primary.yaleBlue,
  },
  wrapper: {
    borderBottomColor: colors.divider.dividerBlueDiv,
    borderBottomWidth: 1,
    borderTopColor: colors.divider.dividerBlueDiv,
    borderTopWidth: 1,
    flexDirection: 'row',
  },
});

export default styles;
