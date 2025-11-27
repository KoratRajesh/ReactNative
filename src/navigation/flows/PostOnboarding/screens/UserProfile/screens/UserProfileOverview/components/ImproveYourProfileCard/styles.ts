import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const btnBg = '#052C45';

const styles = StyleSheet.create({
  btnBg: { ...StyleSheet.absoluteFillObject, borderRadius: borderRadii.sm + 1 },
  btnInside: {
    backgroundColor: btnBg,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[1.5],
    justifyContent: 'center',
    padding: dimensions[3],
  },
  btnTitle: {},
  btnWrap: {
    borderRadius: borderRadii.sm,
    flex: 1,
    overflow: 'hidden',
    padding: 1.2,
  },
  buttonWrap: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  contentWrap: {
    flex: 1,
    width: '100%',
  },
  headerTetx: {
    color: colors.typography.blueDisabled_2,
  },
  headerWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
  },
  infoText: {
    flex: 1,
  },
  infoWrap: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  introText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  lottie: {
    height: '100%',
    width: '100%',
  },
  progressBg: StyleSheet.absoluteFillObject,
  wrapper: {
    borderColor: colors.background.tidalGreen,
    borderRadius: borderRadii.md,
    overflow: 'hidden',
    padding: dimensions[2],
  },
});

export default styles;
