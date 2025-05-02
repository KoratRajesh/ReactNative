import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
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
  flyingDog: { aspectRatio: 1, height: dimensions[5] },
  handleVerifiedIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  mainInfoWrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  modalWrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.monoVariants.chillGrey_2,
    borderRadius: borderRadii.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  monthBadge: {
    backgroundColor: colors.common.black,
    borderRadius: 10,
    bottom: -dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
    position: 'absolute',
  },
  rankInfoText: {
    color: colors.typography.onyx,
    paddingTop: dimensions[3],
    textAlign: 'center',
  },
  schmoozeBadge: {
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[2],
  },
  titleText: {
    alignSelf: 'center',
    paddingHorizontal: dimensions[2],
    textAlign: 'center',
  },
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
