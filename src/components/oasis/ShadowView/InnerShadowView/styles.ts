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
    backgroundColor: colors.common.black,
    opacity: 0.16,
  },
  wrapper: {
    borderColor: colors.common.black,
    borderRadius: borderRadii.lg,
    overflow: 'hidden',
  },
});

export default styles;
