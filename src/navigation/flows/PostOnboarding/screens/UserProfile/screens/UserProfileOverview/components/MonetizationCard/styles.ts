import { colors, dimensions, newColors } from '@foundation';
import { DesignSystem } from '@utils';
import { StyleSheet } from 'react-native';
const designSystem = new DesignSystem();
const styles = StyleSheet.create({
  cardWrapper: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'column',
    gap: 12,
    padding: 12,
  },
  image: {
    aspectRatio: 1,
    width: dimensions[10],
  },
  metaText: {
    color: colors._newColors.typography.onyx,
    flex: 1,
    flexWrap: 'wrap',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: newColors.background.backgroundWhite,
    borderRadius: dimensions[3],
    gap: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[3],
    width: designSystem.calculateWidthByColumns(20, 3),
  },
});

export default styles;
