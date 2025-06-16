import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    alignSelf: 'center',
    height: dimensions[20],
    width: dimensions[23],
  },
  onyxText: { color: colors.typography.onyx },
  text: { textAlign: 'center' },
  textWrapper: {
    gap: dimensions[3],
  },
  wrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
});

export default styles;
