import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomInfo: {
    color: colors.typography.vampireBlack,
    paddingHorizontal: dimensions[5],
    textAlign: 'center',
  },
  frameImage: {
    aspectRatio: 251 / 156,
    height: 156,
  },
  frameImageWrap: {
    alignSelf: 'center',
    height: 156,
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
    aspectRatio: 106 / 132,
    height: 132,
    left: 12,
    position: 'absolute',
    top: 12,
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
