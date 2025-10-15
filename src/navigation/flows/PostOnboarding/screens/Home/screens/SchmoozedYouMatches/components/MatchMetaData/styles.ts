import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  detailWrapper: {
    flexDirection: 'column',
    gap: 2,
    paddingLeft: dimensions[1],
  },
  flashText: { color: colors.common.white },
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
    paddingRight: dimensions[2],
  },
  supervibeIcon: { aspectRatio: 1, height: dimensions[5] },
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
