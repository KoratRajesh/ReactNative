import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: { ...StyleSheet.absoluteFillObject },
  blink: { aspectRatio: 1, height: 20 },
  bottom: {
    gap: dimensions[2],
  },
  gradientBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.lg,
  },
  halfRays: {
    height: 212,
    width: '100%',
  },
  infoText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  insideGradientBg: {
    borderRadius: borderRadii.lg,
    bottom: 1.2,
    left: 1.2,
    position: 'absolute',
    right: 1.2,
    top: 1.2,
  },
  insideWrap: {
    borderRadius: borderRadii.lg,
    gap: dimensions[8],
    marginHorizontal: dimensions[5],
    paddingTop: 90,
    padding: dimensions[5],
  },
  justForYou: {
    alignSelf: 'center',
    aspectRatio: 112 / 144,
    height: 144,
    position: 'absolute',
    top: -90,
  },
  tidalGreenColor: {
    color: colors.background.tidalGreen,
  },
  timerInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
  },
  timerWrapper: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  whiteColor: {
    color: colors.common.white,
  },
  wrapper: {
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[10],
  },
});

export default styles;
