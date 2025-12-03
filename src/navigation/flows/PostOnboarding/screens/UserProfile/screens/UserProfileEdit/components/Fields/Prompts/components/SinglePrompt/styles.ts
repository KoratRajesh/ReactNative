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
  aiText: { color: colors.background.tidalGreen, flex: 1 },
  aiWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  bottomRadius: {
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
  },
  bottomWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
    padding: dimensions[4],
  },
  gradientBg: StyleSheet.absoluteFillObject,
  prompt: { flex: 1 },
  topWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    color: colors.typography.vampireBlack,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
  wrapper: { overflow: 'hidden' },
});

export default styles;
