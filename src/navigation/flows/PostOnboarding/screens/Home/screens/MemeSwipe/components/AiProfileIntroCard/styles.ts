import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  aiPickerWrap: {
    alignItems: 'center',
    borderTopLeftRadius: borderRadii.lg,
    borderTopRightRadius: borderRadii.lg,
    height: dimensions[10],
    left: 0,
    overflow: 'hidden',
    paddingTop: dimensions[1.5],
    position: 'absolute',
    right: 0,
  },
  bgGradient: StyleSheet.absoluteFillObject,
  body: { width: '100%' },
  btnWrapper: {
    marginTop: 22,
    paddingTop: 2,
  },
  cardFrame: { borderWidth: 0 },
  icon: {
    aspectRatio: 1,
    width: 112,
  },
  improveWithAI: {
    color: colors.background.tidalGreen,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 14,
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
  titleText: { color: colors.common.white, textAlign: 'center' },
  titleWrap: {
    alignContent: 'center',
    alignSelf: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: 32,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
});

export default styles;
