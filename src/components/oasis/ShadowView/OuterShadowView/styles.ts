import { StyleSheet } from 'react-native';

import { borderWidths, colors } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderWidth: borderWidths.normal,
    overflow: 'hidden',
  },
  shadow: { ...StyleSheet.absoluteFillObject },
  wrapper: {
    overflow: 'visible',
    position: 'relative',
  },
});

export default styles;
