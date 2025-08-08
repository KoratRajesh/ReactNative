import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, Platform, StyleSheet } from 'react-native';

const iconBg = '#D9D9D9';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    // backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  divider: {
    backgroundColor: colors.others.blueL3,
    height: 1.2,
    marginTop: 8,
    width: '100%',
  },
  heartIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: iconBg,
    borderRadius: borderRadii.full,
    bottom: -12,
    height: 46,
    justifyContent: 'center',
  },
  imageWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.background.tidalGreen,
    borderRadius: 12,
    gap: dimensions[2],
    height: 220,
    paddingHorizontal: 12,
    paddingVertical: 12,
    position: 'absolute',
    top: 57 + (Dimensions.get('screen').width - 40) / 2 - 124,
    width: 199,
  },
  innerWrap: {
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 12,
    gap: dimensions[5],
    paddingHorizontal: 20,
    paddingVertical: 20,
    width: Dimensions.get('screen').width - 40,
  },
  innerWrapper: {
    alignSelf: 'center',
    position: 'absolute',
  },
  lottie: {
    alignSelf: 'center',
    bottom: Platform.select({
      android: -2,
      ios: 6,
    }),
    height: 80,
    position: 'absolute',
    width: 80,
  },
  title: {
    alignSelf: 'center',
    color: colors.primary.yaleBlue,
  },
  tooltip: {
    aspectRatio: 1,
    height: 20,
    left: 12,
    top: -6,
  },
  wrapper: {
    backgroundColor: colors.common.black + convertBase100ToHex(70),
    height: '100%',
    width: '100%',
  },
});

export default styles;
