import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');
const itemWidth = width - 128;
const gap = 17;

const styles = StyleSheet.create({
  compliment: { marginTop: 8, paddingHorizontal: dimensions[5] },
  item: {
    backgroundColor: colors.common.transparent,
    borderRadius: borderRadii.md,
    height: 363,
    marginRight: gap,
    width: itemWidth,
  },
  scrollView: {
    alignItems: 'center',
    paddingHorizontal: 64,
  },
  wrap: { flex: 1 },
});

export default styles;
