import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  activeIndicatorDot: {
    aspectRatio: 1,
    backgroundColor: colors.semantics.aquaGreen,
    borderRadius: borderRadii.full,
    height: 5,
  },
  bgGradient: StyleSheet.absoluteFillObject,
  blurView: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  blurViewButton: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.background.white,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.md,
    borderWidth: 1.5,
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: dimensions[3],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  blurViewButtonText: {
    color: colors.primary.yaleBlue,
    marginRight: dimensions[1],
  },
  blurViewContainer: {},
  blurViewText: {
    color: colors.background.white,
  },
  complimentYouHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: dimensions[5],
    paddingRight: dimensions[4],
  },
  complimentYouImageBackground: {
    borderRadius: borderRadii.md,
    height: 300,
    overflow: 'hidden',
    width: 247,
  },
  complimentYouImageGradient: {
    flex: 1,
  },
  complimentYouImageStyle: {
    borderRadius: borderRadii.md,
  },
  complimentYouMessageContainer: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: borderRadii.sm,
    justifyContent: 'center',
    margin: dimensions[2],
    // minHeight: 52,
    padding: dimensions[2],
  },
  complimentYouNameContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[2],
  },
  complimentYouScrollContent: {
    paddingHorizontal: dimensions[5],
  },
  complimentYouTagItemBlack: {
    backgroundColor: colors.common.black_rgba,
  },
  complimentYouTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  complimentYouWrap: {
    gap: dimensions[4],
    paddingVertical: dimensions[5],
  },
  imageSpacer: {
    flex: 1,
  },
  matchMakerTag: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    paddingHorizontal: 6,
    paddingVertical: 4,
    position: 'absolute',
    right: 8,
    top: 8,
  },
  nameText: {
    color: colors.common.white,
  },
  scoreText: {
    color: colors.common.white,
    paddingLeft: dimensions[2],
  },
  tagItem: {
    alignItems: 'center',
    backgroundColor: colors.common.white_11,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
  },
  tagItemFirst: {
    marginLeft: 0,
  },
  tagItemNotFirst: {
    marginLeft: dimensions[2],
  },
  tagText: {
    color: colors.common.white,
    marginLeft: dimensions[1],
  },
  tagsScrollContent: {
    paddingHorizontal: dimensions[2],
  },
  titleText: {
    color: colors.typography.vampireBlack,
  },
  verifiedIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  viewAllText: {
    color: colors.primary.yaleBlue,
  },
  viewAllWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
});

export const gradientColors = {
  complimentYou: ['#DEEDF7', '#BFDBED', '#C8E0F0'] as const,
  complimentYouImage: [
    'rgba(0,0,0,0.9)',
    'rgba(0,0,0,0.8)',
    'rgba(0,0,0,0.7)',
    'rgba(0,0,0,0.5)',
    'rgba(0,0,0,0.275793)',
    'rgba(0,0,0,0)',
    'rgba(0,0,0,0)',
  ] as const,
};

export const gradientProps = {
  complimentYou: {
    end: { x: 0.5, y: 1 },
    locations: [0, 0.403, 1] as const,
    start: { x: 0.5, y: 0 },
  },
  complimentYouImage: {
    end: { x: 0.5, y: 0 },
    locations: [0, 0.1117, 0.2098, 0.2834, 0.4004, 0.5028, 1] as const,
    start: { x: 0.5, y: 1 },
  },
};
