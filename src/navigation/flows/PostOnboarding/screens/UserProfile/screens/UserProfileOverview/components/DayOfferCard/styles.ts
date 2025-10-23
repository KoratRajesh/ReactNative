import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    flex: 1,
    ...StyleSheet.absoluteFillObject,
  },
  blink: { aspectRatio: 1, height: 20 },
  crossIconWrapper: {
    padding: 4,
    position: 'absolute',
    right: 8,
    top: 8,
  },
  infoWrap: {
    alignItems: 'center',
    gap: dimensions[1],
  },
  innerWrapper: {
    bottom: dimensions[3],
    gap: dimensions[2],
    left: dimensions[2],
    paddingHorizontal: dimensions[2],
    position: 'absolute',
    right: dimensions[2],
  },
  subTitle: { color: colors.common.white },
  tidalGreenColor: {
    color: colors.background.tidalGreen,
  },
  timerInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
  },
  whiteColor: {
    color: colors.common.white,
  },
  wrapper: {
    borderRadius: borderRadii.lg,
    height: 194,
    overflow: 'hidden',
    width: 180,
  },
});

export default styles;
