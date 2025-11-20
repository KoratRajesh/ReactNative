import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  chipTitle: { color: colors.primary.yaleBlue },
  chipWrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[1],
    overflow: 'hidden',
    padding: dimensions[2],
  },
  scrollview: {
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  title: {
    color: colors.typography.vampireBlack,
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    backgroundColor: colors.background.arcticBlue,
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingTop: dimensions[2],
  },
});

export default styles;
