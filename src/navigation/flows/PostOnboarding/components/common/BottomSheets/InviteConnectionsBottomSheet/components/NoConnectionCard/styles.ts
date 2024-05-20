import { colors } from '@foundation';
import { StyleSheet } from 'react-native';
const styles = StyleSheet.create({
  textWrapper: {
    color: colors.typography.onyx,
    flex: 1,
    flexWrap: 'wrap',
  },
  wrapper: {
    backgroundColor: colors.greenShades.matchRecCard,
    borderColor: colors.greenShades.matchRecCard,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    width: '100%',
  },
});

export default styles;
