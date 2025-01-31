import { StyleSheet } from 'react-native';

import { dimensions, colors } from '@foundation';

const styles = StyleSheet.create({
  text: {
    color: colors.typography.onyx,
  },
  titleWrapper: {
    gap: dimensions[1],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[6],
  },
});

export default styles;
