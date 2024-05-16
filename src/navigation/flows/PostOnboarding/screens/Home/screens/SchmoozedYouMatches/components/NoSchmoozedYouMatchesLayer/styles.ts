import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardWrapper: {
    flex: 1,
    justifyContent: 'center',
    marginBottom: dimensions[4],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  editProfileImage: {
    aspectRatio: 80 / 92,
    height: dimensions[22],
  },
  likesYouImage: {
    aspectRatio: 1 / 1,
    height: dimensions[13],
  },
  memesImage: {
    aspectRatio: 1 / 1,
    height: dimensions[22],
  },
  noMatchesWrapper: {
    flex: 1,
  },
  topSection: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  topSectionContent: {
    alignItems: 'center',
    gap: dimensions[1],
  },
  topSectionDescription: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
});

export default styles;
