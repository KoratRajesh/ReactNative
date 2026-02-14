import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');
const itemWidth = width - 40;
const gap = 12;

const styles = StyleSheet.create({
  captionText: {
    color: colors.monoVariants.chillGrey_3,
    paddingBottom: 28,
  },
  captionView: {
    backgroundColor: colors.common.white_11,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.lg,
    justifyContent: 'center',
    padding: dimensions[3],
  },
  compliment: { paddingHorizontal: dimensions[5] },
  contentContainerStyle: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  item: {
    backgroundColor: colors.common.transparent,
    borderRadius: borderRadii.md,
    flex: 1,
    marginRight: gap,
    width: itemWidth,
  },
  renderItemContainer: {
    flex: 1,
  },
  wrap: { flex: 1 },
});

export default styles;
