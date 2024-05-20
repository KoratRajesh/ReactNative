import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  icon: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    width: dimensions[10],
  },
  title: { color: colors._newColors.typography.vampireBlack },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    gap: dimensions[2],
    minWidth: dimensions[14],
  },
});

export default styles;
