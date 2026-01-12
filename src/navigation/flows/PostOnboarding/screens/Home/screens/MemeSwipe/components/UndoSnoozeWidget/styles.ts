import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  image: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 40,
    top: -2,
  },
  title: { color: colors.background.white },
  undoFullWidth: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.sm,
    borderWidth: 0.8,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    overflow: 'hidden',
  },
  undoIconWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.primary.blueShadesBlue_2,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    bottom: -6,
    height: 20,
    justifyContent: 'center',
    position: 'absolute',
  },
  undoTitle: { color: colors.typography.blueDivText },
  undoTitleWrap: {
    flex: 1,
    padding: dimensions[2],
  },
  undoWidget: {
    alignItems: 'center',
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.sm,
    borderWidth: 0.8,
    gap: 8,
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
    width: 70,
  },
  undoWrap: {
    borderBottomLeftRadius: 0,
    borderTopLeftRadius: 0,
    minHeight: 60,
  },
  wrapper: {
    alignItems: 'center',
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.sm,
    borderWidth: 0.8,
    flexDirection: 'row',
    gap: 8,
    height: 60,
    justifyContent: 'center',
    overflow: 'hidden',
    padding: dimensions[2],
  },
});

export default styles;
