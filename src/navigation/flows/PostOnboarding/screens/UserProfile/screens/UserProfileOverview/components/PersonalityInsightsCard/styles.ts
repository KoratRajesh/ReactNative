import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  doge: {
    aspectRatio: 1 / 1,
    height: dimensions[13],
  },
  footerDoodle: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.7,
  },
  infoWrap: {
    alignContent: 'center',
    flex: 1,
    gap: dimensions[1],
    paddingRight: dimensions[4],
  },
  piLottie: {
    height: 104,
    width: 84,
  },
  subTitle: { color: colors.typography.tDisabled },
  title: { color: colors.common.white },
  titleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.background.green,
    borderRadius: borderRadii.lg,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    overflow: 'hidden',
  },
});

export default styles;
