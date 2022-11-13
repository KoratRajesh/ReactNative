import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors } from '@foundation';

const styles = StyleSheet.create({
  brightOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: borderRadii.zero,
    borderTopRightRadius: borderRadii.zero,
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    opacity: 0.12,
  },
  wrapper: {
    borderColor: colors.black,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.thicker,
    overflow: 'hidden',
  },
});

export default styles;
