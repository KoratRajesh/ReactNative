import { borderRadii, colors, dimensions, newColors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    paddingVertical: dimensions[3],
  },
  footerWrap: {
    alignItems: 'center',
  },
  homieImage: {
    height: 52,
    width: 60,
  },
  icon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[3],
  },
  plInsideWrapper: {
    backgroundColor: newColors.background.backgroundWhite,
    borderRadius: borderRadii.sm,
  },
  plane: { height: 32, position: 'absolute', right: -4, top: -4, width: 46 },
  plwrapper: {
    gap: dimensions[3],
  },
  title: { color: colors.typography.onyx, flexWrap: 'wrap' },
  titleTextContainer: { flexDirection: 'column', flex: 1, gap: dimensions[1] },
  wrapper: {
    backgroundColor: newColors.background.backgroundWhite,
    borderColor: newColors.divider.dividerBlueDiv,
    borderRadius: dimensions[5],
    borderWidth: 1.2,
  },
});

export default styles;
