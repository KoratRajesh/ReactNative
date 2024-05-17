import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  borderStyles: {
    borderBottomColor: colors._newColors.primary.yaleBlue,
    borderBottomWidth: 3,
  },
  divider: {
    backgroundColor: colors._newColors.divider.dividerBlueDiv,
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
    color: colors._newColors.primary.yaleBlue,
  },
  wrapper: {
    borderBottomColor: colors._newColors.divider.dividerBlueDiv,
    borderBottomWidth: 1,
    borderTopColor: colors._newColors.divider.dividerBlueDiv,
    borderTopWidth: 1,
    flexDirection: 'row',
  },
});

export default styles;
