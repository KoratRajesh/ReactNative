import { colors, dimensions } from '@foundation';
import {} from '@utils';
import DesignSystem from '@utils/DesignSystem';
import { StyleSheet } from 'react-native';
const designSystem = new DesignSystem();
const styles = StyleSheet.create({
  bottomBorderRadius: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  discountWrapper: {
    alignItems: 'center',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    paddingHorizontal: 4,
    paddingVertical: 12,
  },
  labelText: { color: colors.typography.onyx, textAlign: 'center' },
  originalPrice: {
    color: colors.typography.tDisabled,
    textDecorationLine: 'line-through',
  },
  originalPriceText: {
    color: colors.typography.tDisabled,
  },
  popularWrapper: {
    position: 'absolute',
  },

  priceText: { color: colors.primary.yaleBlue },
  textWrapper: { alignItems: 'center' },
  topWrapper: {
    alignItems: 'center',
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    gap: 16,
    paddingBottom: 16,
    paddingHorizontal: 8,
    paddingTop: dimensions[5],
  },
  wrapper: {
    borderRadius: dimensions[3],
    width: designSystem.calculateWidthByColumns(20, 3),
  },
});

export default styles;
