import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['xs'],
    flexDirection: 'row',
    gap: dimensions[2],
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
  contentWrapper: {
    borderTopLeftRadius: dimensions[4],
    borderTopRightRadius: dimensions[4],
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingTop: dimensions[3],
  },
  title: { color: colors.vampireBlack, paddingLeft: dimensions[4] },
});

export default styles;
