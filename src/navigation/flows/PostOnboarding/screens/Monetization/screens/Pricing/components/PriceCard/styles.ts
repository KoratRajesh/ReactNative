import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  discountWrapper: {
    alignItems: 'center',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 12,
  },
  goldenStar: { aspectRatio: 1, height: dimensions[3] },
  labelText: { color: colors.onyxBlue },
  originalPrice: { textDecorationLine: 'line-through' },
  popularChip: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderRadius: 5,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  priceText: { color: colors.blueTypo },
  textWrapper: { alignItems: 'center' },
  topWrapper: {
    alignItems: 'center',
    gap: 16,
    paddingBottom: 12,
    paddingHorizontal: 8,
  },
  wrapper: {
    borderRadius: dimensions[2],
    paddingTop: dimensions[5],
  },
});

export default styles;
