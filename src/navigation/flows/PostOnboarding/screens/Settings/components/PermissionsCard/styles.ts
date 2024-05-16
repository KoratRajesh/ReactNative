import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
});

export default styles;
