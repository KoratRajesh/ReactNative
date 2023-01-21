import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const styles = StyleSheet.create({
  row: { alignItems: 'center' },
  wrapper: {
    alignItems: 'center',
    borderRadius: borderRadii['lg'],
    height: dimensions[5],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
  },
});

export default styles;
