import { borderWidths, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bar: {
    height: '100%',
    left: 0,
    position: 'absolute',
    top: 0,
    width: 0,
  },
  emptyBar: {
    height: '100%',
  },
  wrapper: {
    height: dimensions[2] + 2 * borderWidths.normal,
    maxHeight: dimensions[2] + 2 * borderWidths.normal,
    overflow: 'hidden',
    position: 'relative',
  },
});

export default styles;
