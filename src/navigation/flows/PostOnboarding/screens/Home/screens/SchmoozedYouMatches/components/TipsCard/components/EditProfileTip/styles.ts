import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardDescription: {
    color: colors._newColors.typography.onyx,
    marginTop: 8,
    textAlign: 'center',
  },
  chipWrapper: {
    alignSelf: 'center',
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.divider.dividerBlueDiv,
    borderRadius: 9,
    borderWidth: 1,
    bottom: -10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    position: 'absolute',
    right: 8,
  },
  editFab: {
    aspectRatio: 1,
    height: dimensions[3],
  },
  editIconWrapper: {
    position: 'absolute',
    right: -5,
    top: 0,
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  imageWrapper: {
    alignSelf: 'center',

    aspectRatio: 1 / 1,
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii.full,
    height: 60,
  },
});

export default styles;
