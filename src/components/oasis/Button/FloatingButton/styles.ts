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
  lgWrapper: {
    alignSelf: 'stretch',
    borderRadius: dimensions[3],
    height: dimensions[13],
  },
  mdWrapper: {
    alignSelf: 'flex-start',
    aspectRatio: 1,
    borderRadius: dimensions[3],
    height: dimensions[11],
  },
  smWrapper: {
    // alignSelf: 'flex-start',
    alignSelf: 'stretch',
    aspectRatio: 1,
    borderRadius: dimensions[3],
    height: dimensions[9],
  },
  wrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    borderWidth: borderWidths['thicker'],
    flexDirection: 'row',
    height: SIZE,
    justifyContent: 'center',
    paddingLeft: dimensions[3],
    paddingRight: dimensions[3],
  },
  xsWrapper: {
    alignSelf: 'flex-start',
    aspectRatio: 1,
    borderRadius: dimensions[1.5],
    height: dimensions[6],
  },
});

export default styles;
