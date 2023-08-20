import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  goldenStar: { aspectRatio: 1, height: dimensions[3] },
  popularChip: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderRadius: 5,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  popularWrapper: {
    left: 20,
    position: 'absolute',
    top: -10,
  },
  priceTile: {
    borderRadius: dimensions[3],
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 66,
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[4],
  },
});

export default styles;
