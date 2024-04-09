import { borderRadii, colors, dimensions } from '@foundation';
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
    backgroundColor: colors.paleBlue,
    gap: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[4],
  },
  cardDescription: {
    color: colors.onyxBlue,
    textAlign: 'center',
  },
  cardHeader: {
    alignItems: 'center',
    backgroundColor: colors.paleBlue,
    flexDirection: 'row',
    gap: dimensions[1.5],
    justifyContent: 'center',
    paddingVertical: dimensions[3],
  },
  cardHeaderText: { marginTop: dimensions[0.5] },
  carouselWrapper: {
    alignItems: 'center',
    backgroundColor: colors.blueL3,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 16,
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
  editIconWrapper: {
    position: 'absolute',
    right: 0,
    top: 8,
  },
  editProfileImage: {
    aspectRatio: 80 / 92,
    height: dimensions[22],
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
  memesImage: {
    aspectRatio: 1 / 1,
    height: 60,
  },

  tipsLogo: { aspectRatio: 1, height: 20 },
});

export default styles;
