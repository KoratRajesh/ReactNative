import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.red,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: dimensions[3],
  },
});

export default styles;
