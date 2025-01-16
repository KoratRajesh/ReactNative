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
    paddingRight: 8,
    position: 'absolute',
    right: 16,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  profilePicWrap: {
    aspectRatio: 1,
    borderRadius: 60,
    height: 24,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
