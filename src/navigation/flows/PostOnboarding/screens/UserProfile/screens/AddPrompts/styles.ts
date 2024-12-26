import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backToMatchText: {
    color: colors.common.white,
  },
  backToMatchWrap: {
    alignItems: 'center',
    backgroundColor: colors.red,
    borderRadius: borderRadii.full,
    bottom: 28,
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    position: 'absolute',
    right: 12,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
