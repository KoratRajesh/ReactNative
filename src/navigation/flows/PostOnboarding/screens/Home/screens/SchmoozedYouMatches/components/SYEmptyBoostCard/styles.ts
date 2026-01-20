import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomInfo: {
    color: colors.common.white,
    paddingHorizontal: dimensions[5],
    textAlign: 'center',
  },
  frameImage: {
    aspectRatio: 14360 / 4440,
    top: -48,
    width: '100%',
  },
  frameImageWrap: {
    alignSelf: 'center',
    height: 144,
  },
  gradient: StyleSheet.absoluteFillObject,
  insideWrap: {
    alignItems: 'center',
    borderRadius: borderRadii.lg,
    gap: dimensions[4],
    overflow: 'hidden',
    paddingVertical: dimensions[6],
  },
  profileImage: {
    alignSelf: 'center',
    aspectRatio: 116 / 130,
    borderRadius: borderRadii.sm,
    height: 100,
  },
  profileScreenFrameImage: {
    height: '100%',
    width: '100%',
  },
  title: {
    color: colors.typography.vampireBlack,
    fontFamily: GTMaruFont.ItalicBold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[4],
    height: 360,
    justifyContent: 'center',
    marginHorizontal: dimensions[5],
    paddingBottom: dimensions[3],
  },
});

export default styles;
