import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  icon: { aspectRatio: 1, height: 20 },
  listItem: {
    flexDirection: 'row',
    gap: dimensions[2],
    paddingVertical: dimensions[4],
  },
  text: {
    color: colors.typography.onyx,
  },
  wrapper: {
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
});

export default styles;
