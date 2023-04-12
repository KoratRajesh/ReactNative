import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[13],
  },
  detailsWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    height: '100%',
  },
  hiddenTagWrapper: { opacity: 0 },
  iconRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  message: { color: colors.philippineGray },
  messageTextIcon: {
    aspectRatio: 1 / 1,
    width: dimensions[2.5],
  },
  messageWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1.5],
  },
  name: { color: colors.vampireBlack },
  nameMessageWrapper: {
    flex: 1,
    gap: dimensions[1],
  },
  replyIcon: {
    aspectRatio: 1 / 1,
    width: dimensions[3],
  },
  time: {
    color: colors.onyx,
    textAlign: 'center',
    width: dimensions[12],
  },
  timeTagWrapper: {
    alignItems: 'flex-end',
    gap: dimensions[1.5],
    paddingTop: dimensions[0.5],
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2.5],
    height: dimensions[20],
  },
});

export default styles;
