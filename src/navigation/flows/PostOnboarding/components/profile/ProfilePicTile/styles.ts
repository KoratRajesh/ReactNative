import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  actionIcon: { aspectRatio: 1, height: 24 },
  actionWrapper: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.matchRecCard,
    borderColor: colors.greenShades.greenDull2,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    marginHorizontal: 16,
    paddingVertical: 12,
  },
  background: { flex: 1 },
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
  crushTooltipWrapper: {},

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
    // borderTopRightRadius: dimensions[5],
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
