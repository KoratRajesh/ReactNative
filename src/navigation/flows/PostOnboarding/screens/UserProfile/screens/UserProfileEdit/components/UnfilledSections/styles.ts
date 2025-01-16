import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  headerWrapper: {
    gap: dimensions[2],
  },
  listWrapper: {
    flexWrap: 'wrap',
    rowGap: dimensions[5],
  },
  subtitleText: {
    color: colors.typography.onyx,
  },
  wrapper: {
    gap: dimensions[5],
  },
});

export default styles;
