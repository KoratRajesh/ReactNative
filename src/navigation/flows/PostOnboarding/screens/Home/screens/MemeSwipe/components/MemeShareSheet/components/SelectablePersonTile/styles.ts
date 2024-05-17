import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  description: { color: colors._newColors.typography.tDisabled },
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
    padding: dimensions[0.5] / 2,
    width: dimensions[10],
  },
  name: { color: colors._newColors.typography.onyx },
  selectedButton: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors._newColors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 0,
    height: dimensions[5],
    justifyContent: 'center',
  },
  selectedDescription: { color: colors._newColors.primary.yaleBlue },
  selectedName: { color: colors.trexPurple },
  unselectedButton: {
    aspectRatio: 1 / 1,
    borderColor: colors._newColors.typography.tDisabled,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths['thick'],
    height: dimensions[5],
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
