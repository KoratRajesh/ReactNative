import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  cloudIcon: {
    // alignSelf: 'flex-end',
    aspectRatio: 64 / 30,
    height: dimensions[7.5],
    // zIndex: 1,
  },
  heartIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[2],
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    // borderColor: colors.white + convertBase100ToHex(72),
    borderRadius: borderRadii.full,
    // borderWidth: borderWidths.thicker,
    height: dimensions[9],
    // transform: [{translateX: 4}],
    // zIndex:1,
  },
  imageBorder: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.coolMint3,
    // backgroundColor: colors.white + convertBase100ToHex(72),
    // backgroundColor: colors.black,
    borderRadius: borderRadii.full,
    height: dimensions[11],
    justifyContent: 'center',
    transform: [{ translateX: 6 }],
    zIndex: 1,
  },
  imageSecond: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[9],
  },
  loadingImageBorder: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.coolMint3,
    // backgroundColor: colors.white + convertBase100ToHex(72),
    // backgroundColor: colors.black,
    borderRadius: borderRadii.full,
    height: dimensions[11],
    justifyContent: 'center',
    transform: [{ translateX: 4 }],
    zIndex: 1,
  },
  loadingImagePlaceholder: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors.neumBlue,
    borderRadius: borderRadii.full,
    height: dimensions[9],
    // zIndex: 1,
  },
  loadingImageSecondPlaceholder: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors.neumBlue,
    borderRadius: borderRadii.full,
    height: dimensions[9],
    zIndex: 1,
  },
  loadingLargeBar: {
    backgroundColor: colors.sunYellow,
    flex: 1,
    height: dimensions[5],
    width: '100%',
  },
  loadingSmallBar: {
    borderRadius: borderRadii.lg,
    height: dimensions[2],
  },
  lockIcon: {
    aspectRatio: 14 / 16,
    height: dimensions[3],
    zIndex: 1,
  },
  lockIconContainer: {
    alignItems: 'center',
    // backgroundColor: colors.black,
    justifyContent: 'center',
    zIndex: 1,
    ...StyleSheet.absoluteFillObject,
  },
  lottieFastFoward: {
    // aspectRatio: 1/1,
    transform: [{ rotate: '135deg' }],
    width: dimensions[20],
  },
  lottieHeartAnimation: {
    // width: dimensions[20],
    height: dimensions[20],
  },
  progressBarConatiner: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  rightIconContainer: {
    // backgroundColor: colors.black,
    padding: dimensions[2],
  },
  textWrapper: {
    alignSelf: 'center',
    // backgroundColor: colors.black,
    flex: 1,
    gap: dimensions[2],
    paddingLeft: dimensions[4],
    // visualContainer: dimensions[2],
  },
  visualContainer: {
    alignItems: 'center',
    // alignSelf: 'center',
    // backgroundColor: colors.black,
    flex: 0.5,
    flexDirection: 'row',
    // height: dimensions[4],
  },
  wrapper: {
    // backgroundColor: colors.white + convertBase100ToHex(72),
    backgroundColor: colors.coolMint3,
    borderRadius: borderRadii.lg,
    flexDirection: 'row',
    height: dimensions[14],
  },
});

export default styles;
