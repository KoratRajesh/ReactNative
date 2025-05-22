import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');

// TODO: change the width logic with the eight grid system

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const styles = StyleSheet.create({
  compliment: { paddingHorizontal: dimensions[5] },
  imageWrap: {
    borderColor: colors.monoVariants.chillGrey_2,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.thin,
    height: 267,
  },
  item: {
    backgroundColor: colors.common.transparent,
    borderRadius: 20,
    marginRight: gap,
    width: itemWidth,
  },
  scrollView: {
    alignItems: 'center',
    marginRight: 50,
    paddingLeft: gutter * 1 + 1 * smallW + 20,
    paddingRight: gutter + smallW + 20,
  },
  wrap: { flex: 1 },
});

export default styles;
