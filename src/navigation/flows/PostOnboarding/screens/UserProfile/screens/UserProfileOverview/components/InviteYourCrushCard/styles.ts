import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  innerWrapper: { flex: 1, marginBottom: 32, marginTop: 16 },
  wrapper: {
    backgroundColor: colors._newColors.others.paleBlue,
    borderRadius: 20,
    flexDirection: 'row',
    flex: 1,
    gap: 12,
    padding: 16,
  },
});

export default styles;
