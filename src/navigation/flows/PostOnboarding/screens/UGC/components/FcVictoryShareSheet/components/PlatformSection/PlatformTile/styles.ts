import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  icon: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    width: dimensions[10],
  },
  title: { color: colors.typography.onyx },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    gap: dimensions[2],
    paddingTop: dimensions[1],
    width: dimensions[14],
  },
});

export default styles;
