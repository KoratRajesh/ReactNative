import {} from '@utils';

import { colors, dimensions } from '@foundation';

import DesignSystem from '@utils/DesignSystem';
import { StyleSheet } from 'react-native';
const designSystem = new DesignSystem();
const styles = StyleSheet.create({
  discountWrapper: {
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 8,
    transform: [{ scale: 1.015 }],
  },
  labelText: { color: colors.typography.onyx, textAlign: 'center' },
  originalPrice: {
    color: colors.primary.yaleBlue,
    textDecorationLine: 'line-through',
  },
  originalPriceText: {
    color: colors.primary.yaleBlue,
  },
  popularWrapper: {
    position: 'absolute',
  },

  priceText: { color: colors.primary.yaleBlue },
  priceTextMain: { color: colors.primary.yaleBlue, lineHeight: 22 },
  textWrapper: { alignItems: 'center' },
  topWrapper: {
    alignItems: 'center',
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    gap: 12,
    paddingBottom: 10,
    paddingHorizontal: 8,
    paddingTop: dimensions[5],
  },
  wrapper: {
    borderRadius: dimensions[3],
    borderWidth: 1.2,
    overflow: 'hidden',
    width: designSystem.calculateWidthByColumns(20, 3),
  },
});

export default styles;
