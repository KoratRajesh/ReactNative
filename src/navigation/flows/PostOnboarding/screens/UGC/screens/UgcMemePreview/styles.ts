import { colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');
const n = 8;
const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = n * smallW + (n - 1) * gutter;
const gap = gutter;

const styles = StyleSheet.create({
  image: {
    borderRadius: 12,
    height: '100%',
    width: itemWidth,
  },
  innerWrapper: { flex: 1, marginBottom: 32, marginTop: 16 },
  item: {
    backgroundColor: colors.transparent,
    borderRadius: 16,
    height: '100%',
    marginRight: gap,
    width: itemWidth,
  },
  scrollView: {
    alignItems: 'center',
    marginRight: 50,
    paddingLeft: 20,
    paddingRight: 20,
  },
  wrapper: {
    backgroundColor: colors.black,
    flex: 1,
  },
});

export default styles;
