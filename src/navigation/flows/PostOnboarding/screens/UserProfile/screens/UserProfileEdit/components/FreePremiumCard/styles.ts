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
    gap: 12,
    overflow: 'hidden',
    padding: 12,
  },
});

export default styles;
