import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  GTMaruFont,
} from '@foundation';
import { StyleSheet } from 'react-native';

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
  avatar: {
    aspectRatio: 1,
    borderColor: colors.common.white,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.thicker,
    height: dimensions[15],
  },
  avatarRow: {
    flexDirection: 'row',
    width: 184,
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  descriptionText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  insideWrap: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    marginBottom: dimensions[8],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  updateButton: {
    width: '100%',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
