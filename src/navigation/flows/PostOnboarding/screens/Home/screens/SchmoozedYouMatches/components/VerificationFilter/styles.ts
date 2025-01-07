import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  checkbox: {},
  text: {
    flex: 1,
  },
  verifyBadge: {
    aspectRatio: 1,
    height: 16,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
});

export default styles;
