import { dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');
const itemWidth = width - 40;
const gap = 12;

const styles = StyleSheet.create({
  cardWrapper: {
    marginRight: gap,
    marginVertical: dimensions[3],
    width: itemWidth,
  },
  compliment: { paddingHorizontal: dimensions[5] },
  scrollView: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  wrap: { flex: 1 },
});

export default styles;
