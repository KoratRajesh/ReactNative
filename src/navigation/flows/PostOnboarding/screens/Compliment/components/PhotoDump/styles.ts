import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');
const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const styles = StyleSheet.create({
  caption: {
    color: colors.typography.onyx,
  },
  captionWrap: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    bottom: 0,
    left: 0,
    padding: 8,
    position: 'absolute',
    right: 0,
  },
  compliment: { paddingHorizontal: dimensions[5] },
  imageWrap: {
    borderColor: colors.monoVariants.chillGrey_2,
    borderWidth: borderWidths.thin,
    height: 267,
  },
  item: {
    backgroundColor: colors.common.transparent,
    borderColor: colors.monoVariants.chillGrey_2,
    borderRadius: borderRadii.lg,
    borderWidth: 0.8,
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
