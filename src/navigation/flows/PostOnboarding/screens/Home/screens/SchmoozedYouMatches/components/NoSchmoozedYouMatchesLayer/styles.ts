import { borderRadii, colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadii['lg'],
    marginBottom: 56,
    overflow: 'hidden',
  },
  cardContent: {
    alignItems: 'center',
    gap: dimensions[5],
  },
  cardContentWrapper: {
    alignItems: 'center',
    backgroundColor: colors.coolMint4,
    gap: dimensions[8],
    paddingBottom: dimensions[9],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[8],
  },
  cardDescription: {
    color: colors.onyxBlue,
    textAlign: 'center',
  },
  cardHeader: {
    alignItems: 'center',
    backgroundColor: colors.white,
    flexDirection: 'row',
    gap: dimensions[1.5],
    justifyContent: 'center',
    paddingVertical: dimensions[3],
  },

  cardHeaderText: { marginTop: dimensions[0.5] },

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
    color: colors.onyxBlue,
    textAlign: 'center',
  },
});

export default styles;
