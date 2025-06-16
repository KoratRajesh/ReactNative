import { colors } from '@foundation';
import { StyleSheet } from 'react-native';
const styles = StyleSheet.create({
  textWrapper: {
    color: colors.typography.onyx,
    flex: 1,
    flexWrap: 'wrap',
  },
  wrapper: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    width: '100%',
  },
});

export default styles;
