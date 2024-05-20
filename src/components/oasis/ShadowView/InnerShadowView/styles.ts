import { StyleSheet } from 'react-native';

import { borderRadii, colors } from '@foundation';

const styles = StyleSheet.create({
  brightOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: borderRadii.zero,
    borderTopRightRadius: borderRadii.zero,
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.12,
  },
  wrapper: {
    borderColor: colors._newColors.common.black,
    borderRadius: borderRadii.lg,
    overflow: 'hidden',
  },
});

export default styles;
