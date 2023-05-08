import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors.white,
    borderColor: colors.black,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thinner'],
    justifyContent: 'center',
    width: dimensions[4.5],
  },
});

export default styles;
