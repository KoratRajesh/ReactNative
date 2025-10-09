import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const border = '#133249';

const styles = StyleSheet.create({
  activateBoost: {
    alignItems: 'center',
    borderTopColor: border,
    borderTopWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[3],
  },
  activeText: { color: colors.background.tidalGreen },
  boostIcon: {
    aspectRatio: 1,
    borderColor: colors.primary.blueShadesBlue_0,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[8],
    left: -8,
  },
  images: {
    flexDirection: 'row',
  },
  insideWrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
  profilePhoto: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 32,
  },
  titleText: { color: colors.common.white, flex: 1 },
  wrapper: {
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderRadius: borderRadii.md,
    width: '100%',
  },
});

export default styles;
