import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    borderRadius: borderRadii['md'],
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[13],
    justifyContent: 'center',
  },
});

export default styles;
