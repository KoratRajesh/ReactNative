import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: borderRadii['full'],
    height: 36,
  },
  subText: { color: colors.onyx },
  textView: {
    gap: 4,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.blueL5,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
});

export default styles;
