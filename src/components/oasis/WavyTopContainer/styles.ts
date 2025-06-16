import { StyleSheet } from 'react-native';

import { borderWidths } from '@foundation';

const styles = StyleSheet.create({
  gapFill: {
    bottom: -1 * borderWidths.thin,
    height: borderWidths.thicker,
    left: 0,
    position: 'absolute',
    width: '100%',
    zIndex: -1,
  },
  wave: {
    position: 'relative',
    width: '100%',
    zIndex: 1,
  },
});

export default styles;
