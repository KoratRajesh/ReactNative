import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, dimensions } from '@foundation';

const styles = StyleSheet.create({
  experimentalWrapper: { borderWidth: borderWidths['zero'] },
  thumbWrapper: {
    aspectRatio: 1 / 1,
    width: dimensions[5],
  },
  wrapper: {
    borderRadius: borderRadii['2xl'],
    height: dimensions[8],
    justifyContent: 'center',
    padding: dimensions[1.5],
    width: dimensions[14],
  },
});

export default styles;
