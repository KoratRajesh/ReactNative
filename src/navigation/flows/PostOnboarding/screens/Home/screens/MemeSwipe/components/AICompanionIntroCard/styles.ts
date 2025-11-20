import { colors, dimensions, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: StyleSheet.absoluteFillObject,
  cardFrame: { borderWidth: 0 },
  image: {
    aspectRatio: 360 / 240,
    width: '100%',
  },
  infoWrap: {
    alignItems: 'center',
    gap: dimensions[1],
  },
  introducing: {
    color: colors.greenShades.gShadesGreen_8,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 4,
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[10],
    justifyContent: 'center',
  },
});

export default styles;
