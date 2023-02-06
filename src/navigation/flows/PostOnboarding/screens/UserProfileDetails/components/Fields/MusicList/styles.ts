import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['xs'],
    padding: dimensions[2],
  },
  chipImage: {
    aspectRatio: 1 / 1,
    borderColor: colors.lilacPurple,
    borderRadius: borderRadii['2xs'],
    borderWidth: borderWidths['normal'],
    height: dimensions[6],
  },
  chipTitle: { color: colors.vampireBlack },
  title: { color: colors.vampireBlack },
  wrapper: { marginBottom: dimensions[7] },
});

export default styles;
