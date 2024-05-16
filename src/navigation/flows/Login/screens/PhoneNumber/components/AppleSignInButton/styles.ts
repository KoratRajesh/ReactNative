import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  icon: {
    aspectRatio: 1 / 1,
    height: dimensions[6],
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['md'],
    height: dimensions[13],
    justifyContent: 'center',
    width: dimensions[14],
  },
});

export default styles;
