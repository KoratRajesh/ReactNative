import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bar: {
    borderRadius: borderRadii['sm'],
    height: dimensions[2],
    width: '100%',
  },
  secondBarWrapper: { marginRight: dimensions[10] },
  shimmerWrapper: {
    flex: 1,
    gap: dimensions[2],
    justifyContent: 'center',
  },
});

export default styles;
