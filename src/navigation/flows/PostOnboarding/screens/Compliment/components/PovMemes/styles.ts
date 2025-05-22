import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');

const bg_color = 'rgba(0,0,0,0.40)';

// TODO: change the width logic with the eight grid system

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const styles = StyleSheet.create({
  compliment: { marginTop: 8, paddingHorizontal: dimensions[5] },
  item: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.monoVariants.chillGrey_2,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.thin,
    height: 267,
    marginRight: gap,
    overflow: 'hidden',
    width: itemWidth,
  },
  meme: { flex: 1 },
  pressablePlay: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    height: dimensions[11],
    justifyContent: 'center',
    position: 'absolute',
    zIndex: 1,
  },
  promt: { color: colors.typography.onyx, padding: dimensions[2] },
  scrollView: {
    alignItems: 'center',
    marginRight: 50,
    paddingLeft: gutter * 1 + 1 * smallW + 20,
    paddingRight: gutter + smallW + 20,
  },
});

export default styles;
