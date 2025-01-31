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
  subText: { color: colors.typography.onyx },
  textView: {
    gap: 4,
  },
  title: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: 12,
  },
  titleText: {
    color: colors.typography.vampireBlack,
    flex: 1,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    overflow: 'hidden',
    padding: 8,
  },
});

export default styles;
