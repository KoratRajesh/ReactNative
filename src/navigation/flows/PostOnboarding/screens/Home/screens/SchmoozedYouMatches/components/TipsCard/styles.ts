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

  editProfileImage: {
    aspectRatio: 80 / 92,
    height: dimensions[22],
  },

  memesImage: {
    aspectRatio: 1 / 1,
    height: dimensions[22],
  },
});

export default styles;
