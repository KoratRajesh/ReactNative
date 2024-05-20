import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');

// TODO: change the width logic with the eight grid system

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 4 * smallW + 3 * gutter;
const gap = gutter;

const styles = StyleSheet.create({
  compliment: { marginTop: 8, paddingHorizontal: dimensions[5] },
  item: {
    aspectRatio: 1 / 1.5,
    backgroundColor: colors._newColors.common.transparent,
    borderRadius: 20,
    gap: 8,
    marginRight: gap,
    width: itemWidth,
  },
  scrollView: {
    alignItems: 'center',
    marginRight: 50,
    paddingLeft: gutter * 2 + 2 * smallW + 20,
    paddingRight: gutter + 2 * smallW + 20,
  },
});

export default styles;
