import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  GTMaruFont,
} from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  aiPickerTetx: {
    color: colors.primary.blueShadesBlue_1,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 14,
  },
  aiPickerWrap: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_9,
    borderColor: colors.divider.dividerGreenDiv,
    borderTopLeftRadius: borderRadii.lg,
    borderTopRightRadius: borderRadii.lg,
    borderWidth: borderWidths.thin,
    height: dimensions[9],
    left: 0,
    overflow: 'hidden',
    paddingTop: dimensions[1.5],
    position: 'absolute',
    right: 0,
    top: 0,
  },
  circleWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    bottom: 50,
    overflow: 'hidden',
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    position: 'absolute',
    width: '100%',
  },
  descriptionText: {
    color: colors.typography.vampireBlack,
    paddingTop: dimensions[5],
    textAlign: 'center',
  },
  gradientBg: StyleSheet.absoluteFillObject,
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  imageTile: {
    alignItems: 'center',
    paddingBottom: 34,
    paddingTop: 24,
  },
  imageWrapper: {
    aspectRatio: 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    height: dimensions[15],
    width: dimensions[15],
  },
  outerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    height: '100%',
    padding: dimensions[5],
    width: '100%',
  },
  progressText: {
    color: colors.primary.yaleBlue,
  },
  tagWrapper: {
    alignItems: 'center',
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.common.white,
    borderRadius: 20,
    borderWidth: borderWidths.thicker,
    bottom: -12,
    height: 24,
    position: 'absolute',
    width: 34,
  },
  timerWrapper: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  topImageWrapper: {
    height: 140,
    width: Dimensions.get('screen').width - 40,
  },
  updateButton: {
    width: '100%',
  },
  waitaMinuteText: { color: colors.background.white },
  waitaMinuteTextWrap: { alignSelf: 'center', bottom: 4, position: 'absolute' },
});

export default styles;
