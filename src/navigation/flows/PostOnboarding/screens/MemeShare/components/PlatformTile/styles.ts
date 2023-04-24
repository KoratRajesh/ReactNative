import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  icon: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[10],
    width: dimensions[10],
  },
  title: { color: colors.vampireBlack, marginTop: dimensions[2] },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    marginRight: dimensions[7],
  },
});

export default styles;
