import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const bg_color = 'rgba(9, 59, 93, 1)';

const styles = StyleSheet.create({
  backToMatchText: {
    color: colors.common.white,
  },
  backToMatchWrap: {
    alignItems: 'center',
    backgroundColor: bg_color,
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
  tipIconContainer: {
    bottom: '100%',
    position: 'absolute',
    right: 16,
  },
  tipTextContainer: {
    backgroundColor: colors.common.black,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
