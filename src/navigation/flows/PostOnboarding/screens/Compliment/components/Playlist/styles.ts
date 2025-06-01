import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');

// TODO: change the width logic with the eight grid system

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 4 * smallW + 3 * gutter;
const gap = gutter;
const nameHeight = 34;
const itemHeight = 267;

const styles = StyleSheet.create({
  compliment: { marginTop: 8, paddingHorizontal: dimensions[5] },
  item: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.monoVariants.chillGrey_2,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.thin,
    height: itemHeight,
    marginRight: gap,
    overflow: 'hidden',
    width: itemWidth,
  },
  nameText: {
    color: colors.typography.onyx,
  },
  nameView: {
    height: nameHeight,
    paddingHorizontal: 8,
    paddingTop: 6,
  },
  scrollView: {
    alignItems: 'center',
    marginRight: 50,
    paddingLeft: gutter * 2 + 2 * smallW + 20,
    paddingRight: gutter + 2 * smallW + 20,
  },
});

export default styles;
