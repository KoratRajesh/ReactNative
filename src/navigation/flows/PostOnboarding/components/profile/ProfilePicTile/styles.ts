import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  background: { flex: 1 },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    opacity: 0.9,
  },
  fullScreenModal: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'center',
  },
  gradient: {
    alignItems: 'flex-start',
    // borderBottomLeftRadius: dimensions[5],
    // borderBottomRightRadius: dimensions[5],
    bottom: 0,
    left: 0,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[8],
    position: 'absolute',
    right: 0,
  },
  image: { aspectRatio: 3 / 4, borderRadius: dimensions[5] },
  imageFallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.darkBlueExtraLight,
  },
  supervibeSheet: {
    alignItems: 'center',
    backgroundColor: colors.white,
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
    top: 20,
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
});

export default styles;
