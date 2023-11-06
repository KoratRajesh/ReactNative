import { StyleSheet } from 'react-native';

import { borderWidths, dimensions } from '@foundation';

const SIZE = dimensions[15];

const styles = StyleSheet.create({
  button: { alignSelf: 'flex-end' },
  defaultWrapper: {
    justifyContent: 'center',
    paddingHorizontal: dimensions[0],
    width: SIZE,
  },
  innerWrapper: { gap: dimensions[2] },
  wrapper: {
    alignItems: 'center',
    borderWidth: borderWidths['thicker'],
    flexDirection: 'row',
    height: SIZE,
    justifyContent: 'center',
    paddingLeft: dimensions[3],
    paddingRight: dimensions[3],
  },
});

export default styles;
