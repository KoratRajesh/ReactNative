import { borderRadii, colors, dimensions, newColors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    color: colors.primary.yaleBlue,
    paddingVertical: dimensions[3],
  },
  footerWrap: {
    alignItems: 'center',
  },
  innerWrapper: {
    margin: dimensions[2],
  },
  plInsideWrapper: {
    backgroundColor: newColors.background.backgroundWhite,
    borderRadius: borderRadii.md,
  },
  wrapper: {
    gap: dimensions[3],
  },
});

export default styles;
