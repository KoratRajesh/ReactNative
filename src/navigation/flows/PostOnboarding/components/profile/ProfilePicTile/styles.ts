import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  activeIndicator: {
    alignItems: 'center',
    backgroundColor: colors.semantics.aquaGreenGreen_2,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    padding: 3,
  },
  activeIndicatorDot: {
    aspectRatio: 1,
    backgroundColor: colors.semantics.aquaGreen,
    borderRadius: borderRadii.full,
    height: 6,
  },
  activeTag: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: 20,
    borderWidth: 0.8,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[1],
    paddingVertical: 2,
    position: 'absolute',
    right: 8,
    top: 8,
  },
  activeText: { color: colors.semantics.aquaGreen },
  background: { flex: 1 },
  captionText: { color: colors.greenShades.gShadesGreen_3 },
  captionView: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerGreenDiv,
    borderRadius: borderRadii.lg,
    padding: dimensions[3],
    paddingBottom: dimensions[10],
  },
  crushSheet: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    flexDirection: 'column',
    gap: 12,
    padding: 20,
  },
  crushTooltipImage: {
    height: 36,
    width: 173,
  },
  gradient: {
    alignItems: 'flex-start',
    bottom: 0,
    left: 0,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[8],
    position: 'absolute',
    right: 0,
  },
  image: { aspectRatio: 3 / 4 },
  imageFallback: {
    ...StyleSheet.absoluteFillObject,
  },
  likeThumbIconWrap: {
    bottom: dimensions[3],
    position: 'absolute',
    right: dimensions[3],
  },
  matchRecToolTip: {
    height: 20,
    width: 20,
  },
  matchRecToolTipWrapper: { bottom: -4, position: 'absolute', zIndex: 3 },
  popularBadge: {
    borderBottomLeftRadius: dimensions[4],
    borderTopRightRadius: dimensions[4],
    padding: 4,
  },
  popularBadgeInside: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[1],
    borderTopLeftRadius: dimensions[1],
    borderTopRightRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[2],
    paddingVertical: 5,
  },
  popularBadgeWrap: {
    flexDirection: 'row',
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 4,
  },
  supervibeSheet: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    flexDirection: 'column',
    gap: 20,
    padding: 20,
  },
  supervibeToolTip: {
    bottom: -40,
    left: 0,
    position: 'absolute',
  },
  tooltipImage: { height: 60, width: 220 },
  ugcBadge: {
    left: 12,
    paddingBottom: 45,
    paddingRight: 45,
    position: 'absolute',
    top: 12,
    zIndex: 4,
  },
  ugcBadgeImage: {
    height: 32,
    width: 32,
  },
  wrapper: {
    overflow: 'visible',
    width: '100%',
    zIndex: 2,
  },
  yourCrushTooltipImage: {
    height: 36,
    width: 120,
  },
});

export default styles;
