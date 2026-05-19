import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  newColors,
} from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  badge: { aspectRatio: 1, height: dimensions[11] },
  countInfo: { color: colors.primary.yaleBlue },
  countInfoText: { color: colors.typography.onyx },
  createYourHandle: {
    color: colors.primary.yaleBlue,
  },
  createYourHandleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingVertical: dimensions[3],
  },
  creatorImageFrame: {
    aspectRatio: 1.19,
    height: dimensions[13],
  },
  creatorImageWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorInfoInside: {
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
  },
  creatorPhoto: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 40,
    position: 'absolute',
  },
  discontinuedView: {
    alignItems: 'center',
    backgroundColor: colors.semantics.cinnamonRedRed_3,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    marginHorizontal: 16,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  engagementView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[4],
  },
  handleVerifiedIcon: {
    aspectRatio: 1,
    height: 16,
  },
  infoMemeGap: {
    gap: dimensions[2],
  },
  infoSubtitle: {
    // marginRight: dimensions[7]
  },
  infoText: {
    flex: 1,
    gap: dimensions[1],
  },
  infoTitle: {},
  metricCard: {
    alignItems: 'center',
    backgroundColor: newColors.background.backgroundWhite,
    borderColor: newColors.divider.dividerWhiteDiv,
    borderRadius: dimensions[2],
    borderWidth: 1.2,
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
    padding: dimensions[2],
  },
  metricCardFc: {
    alignItems: 'center',
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.normal,
    flex: 1,
    gap: dimensions[0.5],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  metricCardView: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
  },
  metricCardViewFc: {
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
  },
  nextButton: {
    transform: [{ scaleX: -1 }],
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[1],
  },
  uploadInfoWrap: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[3],
  },
});

export { styles };
