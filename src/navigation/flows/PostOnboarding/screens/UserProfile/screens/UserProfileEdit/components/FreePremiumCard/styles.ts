import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: borderRadii['full'],
    height: 36,
  },
  icon: {
    alignSelf: 'flex-end',
  },
  subText: { color: colors._newColors.typography.onyx },
  textView: {
    gap: 4,
  },
  title: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: 8,
  },
});

export default styles;
