import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  description: { color: colors.philippineGray },
  detailsWrapper: {
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    flex: 1,
  },
  imageWrapper: {
    aspectRatio: 1 / 1,
    borderColor: colors.lilacPurple,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thick'],
    padding: dimensions[0.5] / 2,
    width: dimensions[10],
  },
  name: { color: colors.onyx },
  selectedButton: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors.aquamarineGreen,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thick'],
    height: dimensions[4],
    justifyContent: 'center',
  },
  selectedDescription: { color: colors.lilacPurple },
  selectedName: { color: colors.trexPurple },
  unselectedButton: {
    aspectRatio: 1 / 1,
    borderColor: colors.onyx,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths['thick'],
    height: dimensions[4],
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
