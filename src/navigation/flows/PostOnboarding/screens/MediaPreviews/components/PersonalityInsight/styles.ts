import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');
const itemWidth = width - 40;
const gutter = 12;

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    opacity: 0.5,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bullet: {
    color: colors.typography.tDisabled,
  },
  card: {
    borderRadius: borderRadii.md,
    gap: dimensions[1],
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    zIndex: 1,
  },
  infoWrap: {
    gap: dimensions[6],
  },
  item: {
    backgroundColor: colors.common.transparent,
    borderRadius: borderRadii.md,
    height: 363,
    marginRight: gutter,
    width: itemWidth,
  },
  motherDayTagText: { color: colors.typography.tDisabled },
  motherDayTagWrap: {
    backgroundColor: colors.common.black + convertBase100ToHex(42),
    borderRadius: borderRadii.full,
    marginRight: 'auto',
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[1],
  },
  scrollView: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  suggestionText: {
    color: colors.typography.tDisabled,
  },
  suggestionTextWrap: {
    paddingTop: dimensions[8],
  },
  wrap: { flex: 1 },
  wrapper: {
    borderRadius: borderRadii.md,
    justifyContent: 'center',
  },
});

export default styles;
