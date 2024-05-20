import { colors } from '@foundation';
import { StyleSheet } from 'react-native';
const styles = StyleSheet.create({
  textWrapper: {
    color: colors._newColors.typography.onyx,
    flex: 1,
    flexWrap: 'wrap',
  },
  wrapper: {
    backgroundColor: colors._newColors.greenShades.matchRecCard,
    borderColor: colors._newColors.greenShades.matchRecCard,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    width: '100%',
  },
});

export default styles;
