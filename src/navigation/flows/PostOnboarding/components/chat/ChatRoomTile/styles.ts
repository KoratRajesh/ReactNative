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
  message: { color: colors._newColors.typography.onyx },
  messageTextIcon: {
    aspectRatio: 1 / 1,
    width: dimensions[3],
  },
  messageWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1.5],
  },
  name: { color: colors._newColors.typography.vampireBlack },
  nameMessageWrapper: {
    flex: 1,
    gap: dimensions[1],
  },
  replyIcon: {
    aspectRatio: 1 / 1,
    width: dimensions[3],
  },
  time: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
    width: dimensions[12],
  },
  timeTagWrapper: {
    gap: dimensions[1.5],
    height: '100%',
    paddingLeft: dimensions[3],
    paddingRight: dimensions[5],
    paddingTop: dimensions[0.5],
    top: 20,
  },
  unread: {
    backgroundColor: colors._newColors.semantics.cinnamonRed,
    borderColor: colors._newColors.common.white,
    borderRadius: borderRadii['full'],
    borderWidth: 1.6,
    height: dimensions[3],
    position: 'absolute',
    right: 2,
    top: -1,
    width: dimensions[3],
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2.5],
    height: dimensions[20],
  },
});

export default styles;
