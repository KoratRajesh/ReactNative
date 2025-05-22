import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');

// TODO: change the width logic with the eight grid system

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 4 * smallW + 3 * gutter;
const gap = gutter;

const styles = StyleSheet.create({
  compliment: { marginTop: 8, paddingHorizontal: dimensions[5] },
  image: {
    borderColor: colors.monoVariants.chillGrey_2,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.thin,
    height: 267,
  },
  item: {
    marginRight: gap,
    overflow: 'hidden',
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
