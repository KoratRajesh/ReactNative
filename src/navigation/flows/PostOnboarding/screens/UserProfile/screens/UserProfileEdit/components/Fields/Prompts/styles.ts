import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  aiPickerTetx: {
    color: colors.background.tidalGreen,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 14,
  },
  aiPickerWrap: {
    alignItems: 'center',
    borderBottomLeftRadius: borderRadii.sm,
    borderBottomRightRadius: borderRadii.sm,
    bottom: 0,
    height: dimensions[9],
    left: 0,
    overflow: 'hidden',
    paddingTop: dimensions[4.5],
    position: 'absolute',
    right: 0,
  },
  gradientBg: StyleSheet.absoluteFillObject,
  headerWrapper: { gap: dimensions[2] },
  subTitleText: { color: colors.typography.onyx },
  titleText: { color: colors.typography.vampireBlack },
  toolTipHeadingWrap: {
    justifyContent: 'space-between',
  },
  toolTipInnerWrap: {
    alignItems: 'stretch',
    borderRadius: borderRadii['full'],
  },

  wrapper: {
    gap: dimensions[5],
  },
});

export { styles };
