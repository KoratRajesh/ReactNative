import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bookmarkIconWrap: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[4],
  },
  creatorHandleInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  creatorImage: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 40,
    position: 'absolute',
  },
  creatorImageFrame: {
    aspectRatio: 1.19,
    height: dimensions[13],
  },
  creatorInfo: {
    flex: 1,
    gap: dimensions[1],
  },
  creatorInfoInside: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  creatorInfoView: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorInfoWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.primary.blueShadesBlue_8,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[3],
  },
  forwardIcon: { aspectRatio: 1, height: 16 },
  handleVerifiedIcon: {
    aspectRatio: 1,
    height: 16,
  },
  info: {
    color: colors.typography.vampireBlack,
  },
  moreOptionsButton: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: dimensions[4],
    borderWidth: 1.2,
    flex: 1,
    gap: dimensions[2],
    padding: dimensions[3],
  },
  reasonWrap: {
    flexDirection: 'row',
    gap: dimensions[2],
    marginTop: dimensions[3],
  },
  reportText: { color: colors.semantics.cinnamonRed },
  reportWrap: { flexDirection: 'row', gap: dimensions[2] },
  vibeWithMemeText: { color: colors.typography.onyx },
  whySeeingText: { color: colors.typography.vampireBlack },
  wrapper: {
    gap: dimensions[6],
    padding: dimensions[4],
  },
});

export default styles;
