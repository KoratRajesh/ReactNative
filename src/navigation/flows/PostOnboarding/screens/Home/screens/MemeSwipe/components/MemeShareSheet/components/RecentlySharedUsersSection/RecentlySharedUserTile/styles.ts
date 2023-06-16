import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
  },
  imageWrapper: {
    aspectRatio: 1 / 1,
    width: dimensions[10],
  },
  label: {
    color: colors.onyx,
    textAlign: 'center',
  },
  selectedImageWrapper: {
    borderColor: colors.lilacPurpleLight,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thick'],
    padding: dimensions[0.5] / 2,
  },
  selectedLabel: { color: colors.black },
  tickWrapper: {
    backgroundColor: colors.aquamarineGreen,
    borderColor: colors.black,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thin'],
    padding: dimensions[0.5] / 2,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[1.5],
    justifyContent: 'center',
  },
});

export default styles;
