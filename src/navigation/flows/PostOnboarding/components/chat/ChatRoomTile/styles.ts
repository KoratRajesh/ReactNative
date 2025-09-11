import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
const OVERLAY = '#DFEFFA';
const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[13],
  },
  catfish: {
    aspectRatio: 1,
    bottom: 0,
    height: 16,
    position: 'absolute',
    right: 0,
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
  imageOverlay: {
    aspectRatio: 1,
    backgroundColor: OVERLAY + convertBase100ToHex(60),
    borderRadius: borderRadii.full,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  matchIcon: {
    aspectRatio: 1,
    bottom: -3,
    height: dimensions[5],
    position: 'absolute',
    right: -2,
  },
  message: { color: colors.typography.onyx },
  messageTextIcon: {
    aspectRatio: 1 / 1,
    width: dimensions[3],
  },
  messageWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1.5],
  },
  name: { color: colors.typography.vampireBlack },
  nameMessageWrapper: {
    flex: 1,
    gap: dimensions[1],
  },
  playIcon: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
    top: -2,
  },
  replyIcon: {
    marginRight: dimensions[1],
  },
  time: {
    color: colors.typography.onyx,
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
    backgroundColor: colors.semantics.cinnamonRed,
    borderColor: colors.common.white,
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
