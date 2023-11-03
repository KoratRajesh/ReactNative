import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.blueL5,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    paddingVertical: dimensions[3],
  },
});

export default styles;
