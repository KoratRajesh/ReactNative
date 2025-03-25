import { borderRadii, colors, dimensions } from '@foundation';
import { Platform, StyleSheet } from 'react-native';

const INSTA_BG = '#FFF5FA';
const INSTA_BORDER = '#FFE5F2';
const INSTA_TEXT = '#A74E7A';

const styles = StyleSheet.create({
  bottomWrap: { gap: dimensions[6], paddingHorizontal: dimensions[5] },
  countInfo: { color: colors.primary.yaleBlue },
  countInfoText: { color: colors.typography.onyx },
  creatorHandleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  creatorImageFrame: {
    aspectRatio: 1.19,
    height: dimensions[15.5],
  },
  creatorImageWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  creatorInfoInside: {
    flex: 1,
    gap: dimensions[3],
  },
  creatorInfoWrap: { gap: dimensions[5] },
  creatorPhoto: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 48,
    position: 'absolute',
  },
  exclusiveTitle: { color: colors.primary.yaleBlue },
  handleVerifiedIcon: {
    aspectRatio: 1,
    height: 16,
  },
  info: {
    color: colors.typography.vampireBlack,
  },
  insideWrapper: {
    alignItems: 'center',
    height: 30,
    justifyContent: 'center',
  },
  instaText: { color: INSTA_TEXT },
  instaView: {
    backgroundColor: INSTA_BG,
    borderColor: INSTA_BORDER,
  },
  leaves: {
    height: dimensions[5],
    width: dimensions[2],
  },
  linearGradient: { height: '100%', position: 'absolute', width: '100%' },
  mediaInfo: {
    alignItems: 'center',
    color: colors.typography.vampireBlack,
    flexDirection: 'row',
    flex: 1,
  },
  metricCard: {
    gap: dimensions[1],
  },
  metricCardView: {
    flexDirection: 'row',
    gap: dimensions[5],
  },
  sepratorView: {
    backgroundColor: colors.monoVariants.chillGrey_2,
    width: 1.6,
  },
  socialMediaIcon: {
    aspectRatio: 1,
    height: dimensions[10],
  },
  socialMediaView: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[2],
    paddingRight: dimensions[3],
  },
  titleView: {
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
  },
  twitterText: { color: colors.primary.yaleBlue },
  twitterView: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.monoVariants.chillGrey_2,
  },
  wrapper: {
    gap: dimensions[8],
    paddingBottom: Platform.OS === 'ios' ? dimensions[5] : dimensions[2],
  },
});

export { styles };
