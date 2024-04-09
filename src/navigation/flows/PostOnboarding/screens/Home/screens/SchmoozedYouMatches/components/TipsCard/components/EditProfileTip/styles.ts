import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardDescription: {
    color: colors.onyxBlue,
    textAlign: 'center',
  },
  chipWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderColor: colors.dividerColor,
    borderRadius: 9,
    borderWidth: 1,
    bottom: -10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    position: 'absolute',
    right: 24,
  },
  editFab: {
    aspectRatio: 1,
    height: dimensions[5],
  },
  editIconWrapper: {
    position: 'absolute',
    right: 0,
    top: 8,
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  imageWrapper: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.white,
    borderRadius: borderRadii.full,
    height: 92,
  },
});

export default styles;
