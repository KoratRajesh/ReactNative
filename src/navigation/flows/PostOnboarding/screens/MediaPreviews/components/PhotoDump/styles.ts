import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');
const itemWidth = width - 40;
const gap = 12;

const styles = StyleSheet.create({
  compliment: { paddingHorizontal: dimensions[5] },
  item: {
    backgroundColor: colors.common.transparent,
    borderRadius: borderRadii.md,
    height: 437,
    marginRight: gap,
    width: itemWidth,
  },
  scrollView: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  wrap: { flex: 1 },
});

export default styles;
