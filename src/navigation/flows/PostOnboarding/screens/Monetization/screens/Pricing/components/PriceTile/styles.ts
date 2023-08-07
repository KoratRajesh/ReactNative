import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const COLOR_BG = '#F1F1F1';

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
    top: -5,
  },
  priceTile: {
    backgroundColor: COLOR_BG,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[4],
  },
});

export default styles;
