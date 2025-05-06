import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.lg,
  },
  checkLeaderboard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  checkLeaderboardText: { color: colors.primary.yaleBlue },
  confetti: {
    alignSelf: 'center',
    height: '100%',
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  creatorAvtar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorImageFrame: {
    aspectRatio: 1.22,
    height: dimensions[22.5],
  },
  creatorPhoto: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[17.5],
    position: 'absolute',
  },
  handleVerifiedIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  modalWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  monthBadge: {
    backgroundColor: colors.common.black,
    borderRadius: 10,
    bottom: -dimensions[4],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
    position: 'absolute',
  },
  rankInfoText: {
    color: colors.typography.onyx,
    paddingTop: dimensions[2],
    textAlign: 'center',
  },
  shareBtnModal: { width: 'auto' },
  shareBtnNoraml: { width: '100%' },
  titleText: { alignSelf: 'center' },
  userHandle: {
    color: colors.typography.vampireBlack,
  },
  userHandleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  userInfoWrap: {
    gap: dimensions[2],
  },
});

export default styles;
