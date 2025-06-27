import { borderRadii, colors, dimensions, newColors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    paddingVertical: dimensions[3],
  },
  footerWrap: {
    alignItems: 'center',
  },
  homieImage: {
    aspectRatio: 1,
    height: dimensions[11],
  },
  icon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
  insideWrapper: {
    backgroundColor: newColors.background.backgroundWhite,
    borderRadius: borderRadii.sm,
  },
  title: { color: colors.typography.onyx, flexWrap: 'wrap' },
  titleTextContainer: { flexDirection: 'column', flex: 1, gap: dimensions[1] },
  wrapper: {
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
