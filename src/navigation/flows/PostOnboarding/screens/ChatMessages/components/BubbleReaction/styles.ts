import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.common.black,
    borderRadius: borderRadii['full'],
    borderWidth: 0.8,
    justifyContent: 'center',
    width: dimensions[5],
  },
});

export default styles;
