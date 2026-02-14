import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  activeIndicatorDot: {
    aspectRatio: 1,
    backgroundColor: colors.semantics.aquaGreen,
    borderRadius: borderRadii.full,
    height: 5,
  },
  detailWrapper: {
    flexDirection: 'column',
    gap: 2,
  },
  flashText: { color: colors.common.white, paddingLeft: dimensions[1] },
  gradientBg: {
    transform: [{ rotate: '180deg' }],
    ...StyleSheet.absoluteFillObject,
  },
  hasUserAction: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.xs,
    flexDirection: 'row',
    gap: dimensions[1],
    marginRight: dimensions[1],
    overflow: 'hidden',
    padding: dimensions[1],
  },
  matchAction: {
    alignItems: 'center',
    backgroundColor: colors.common.transparent,
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[2],
  },
  matchActionImage: { aspectRatio: 1, height: dimensions[5] },
  metaData: {
    bottom: 0,
    gap: 6,
    paddingLeft: dimensions[1],
    position: 'absolute',
    width: '100%',
  },
  nameWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    paddingLeft: dimensions[1],
    paddingRight: dimensions[2],
  },
  pokedYouTagItemBlack: {
    backgroundColor: colors.common.black_rgba,
  },
  supervibeIcon: { aspectRatio: 1, height: dimensions[5] },
  tagIcon: {
    height: dimensions[3],
    width: dimensions[3],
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
  text: { color: colors.common.white },
  thunder: {
    aspectRatio: 0.76,
    height: dimensions[7],
    opacity: 0.8,
    position: 'absolute',
    right: 9,
    top: -2,
  },
  verifiedIcon: { aspectRatio: 1, marginLeft: 4, width: 12 },
  wrapper: {
    borderRadius: dimensions[3],
    bottom: 0,
    overflow: 'hidden',
    position: 'absolute',
    top: 0,
    width: '100%',
  },
});

export default styles;
