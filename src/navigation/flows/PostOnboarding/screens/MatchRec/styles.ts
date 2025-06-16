import { Dimensions, StyleSheet } from 'react-native';
import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  image: { flex: 1 },
  topHearts: {
    height: dimensions[18],
    position: 'absolute',
    width: Dimensions.get('screen').width,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
