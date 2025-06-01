import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomWrap: {
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  feedbackBadge: {
    aspectRatio: 1,
    height: dimensions[15],
    position: 'absolute',
    right: -dimensions[3],
    top: -dimensions[4],
  },
  frameImageWrap: {
    alignSelf: 'center',
    height: dimensions[65],
    width: dimensions[50],
  },
  gradientBg: {
    ...StyleSheet.absoluteFillObject,
  },
  hideIcon: {
    aspectRatio: 1,
    width: dimensions[4],
  },
  infoText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  infoTextWrap: {
    gap: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
  insideWrapper: {
    gap: dimensions[4],
  },
  notSeeResponse: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
  },
  notch: {
    alignSelf: 'center',
    backgroundColor: colors.divider.dividerWhiteDiv,
    borderRadius: 3,
    height: dimensions[1.5],
    position: 'absolute',
    top: dimensions[2],
    width: dimensions[13],
  },
  photoWrap: {
    alignSelf: 'center',
    aspectRatio: 0.75,
    bottom: 0,
    height: 206,
    position: 'absolute',
  },
  profileImage: {
    alignSelf: 'center',
    aspectRatio: 0.75,
    borderTopLeftRadius: borderRadii.xs,
    borderTopRightRadius: borderRadii.xs,
    bottom: 0,
    height: 208,
    position: 'absolute',
  },
  profileScreenFrameImage: {
    height: '100%',
    width: '100%',
  },
  topViewWrap: {
    height: dimensions[72],
    justifyContent: 'flex-end',
  },
  verifyIconWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii['2xs'],
    height: dimensions[8],
    justifyContent: 'center',
    width: dimensions[8],
  },
  wrapper: {
    borderTopEndRadius: borderRadii.md,
    borderTopLeftRadius: borderRadii.md,
    gap: dimensions[6],
    overflow: 'hidden',
  },
});

export default styles;
