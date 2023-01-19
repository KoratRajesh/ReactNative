import { StyleSheet } from 'react-native';

import { borderWidths } from '@foundation';

const WAVE_HEIGHT = 15;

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
    height: WAVE_HEIGHT,
    position: 'relative',
    width: '100%',
    zIndex: 0,
  },
});

export default styles;
