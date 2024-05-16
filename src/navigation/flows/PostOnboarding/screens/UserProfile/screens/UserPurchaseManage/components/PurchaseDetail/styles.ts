import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardHeader: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  cardItem: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
  icon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  text: {
    color: colors._newColors.typography.onyx,
  },
});

export default styles;
