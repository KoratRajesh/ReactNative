import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 42 / 56,
    borderRadius: borderRadii.xs,
    height: 56,
  },
  avatarWrapper: { flexDirection: 'row', gap: 4 },
  card: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 16,
    height: 152,
    justifyContent: 'center',
    left: 20,
    overflow: 'hidden',
    width: Dimensions.get('screen').width - 40,
  },
  carouselWrap: {
    paddingTop: 12,
  },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1.2,
    marginVertical: 12,
    width: '100%',
  },
  fallbackContainer: {
    paddingTop: 16,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    width: '100%',
  },
  iconWrap: {
    aspectRatio: 1,
    bottom: -4,
    height: dimensions[6.5],
    position: 'absolute',
  },
  insightText: {
    color: colors.typography.vampireBlack,
    justifyContent: 'center',
    textAlign: 'center',
  },
  lottie: {
    height: 14,
    width: 140,
  },
  mainCarouselWrap: {
    overflow: 'hidden',
    width: Dimensions.get('screen').width,
  },
  matchTypeInfoCard: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.md,
    gap: dimensions[4],
    height: 152,
    justifyContent: 'center',
    marginHorizontal: dimensions[5],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
  photo1: { transform: [{ rotate: '-8deg' }] },
  photo2: { transform: [{ rotate: '8deg' }] },
  photoAvatar: {
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 12,
    borderWidth: 1.2,
    height: 24,
    width: 24,
  },
  povHeaderText: {
    color: colors.primary.blueShadesBlue_4,
  },
  povItemWrap: {
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: dimensions[3],
  },
  sparkIcon: {
    aspectRatio: 1,
    height: 12,
  },
  wrapper: {
    gap: dimensions[2],
  },
  youConnect: {
    textAlign: 'center',
  },
});

export default styles;
