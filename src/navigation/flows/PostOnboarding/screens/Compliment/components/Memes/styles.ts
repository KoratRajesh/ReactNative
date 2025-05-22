import { borderRadii, borderWidths, colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');

// TODO: change the width logic with the eight grid system

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const styles = StyleSheet.create({
  item: {
    borderColor: colors.monoVariants.chillGrey_2,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.thin,
    height: 267,
    marginRight: gap,
    overflow: 'hidden',
    width: itemWidth,
  },
  scrollView: {
    alignItems: 'center',
    marginRight: 50,
    paddingLeft: gutter * 1 + 1 * smallW + 20,
    paddingRight: gutter + smallW + 20,
  },
});

export default styles;
