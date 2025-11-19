import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 80 / 110,
    borderColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.md,
    borderWidth: 4,
    height: 110,
  },
  avatarWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    height: 120,
    position: 'absolute',
  },
  avatarWrapper: { flexDirection: 'row', gap: 4 },
  card: {
    alignContent: 'center',
    alignItems: 'center',
    gap: dimensions[2],
    justifyContent: 'center',
    overflow: 'hidden',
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
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    borderWidth: 3,
    bottom: -8,
    height: dimensions[13],
    justifyContent: 'center',
    overflow: 'hidden',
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
  matchIcon: {
    aspectRatio: 1,
    height: dimensions[13],
  },
  matchTypeInfo: {
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    marginBottom: 12,
    marginTop: 70,
    paddingHorizontal: 12,
    width: '100%',
  },
  matchTypeInfoCard: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.lg,
    marginHorizontal: dimensions[5],
    marginTop: dimensions[17.5],
    overflow: 'hidden',
  },
  memeInCommon: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    height: 46,
    justifyContent: 'center',
    marginTop: 'auto',
    width: '100%',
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
  povInfoWrap: {
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
    marginTop: 40,
    paddingHorizontal: 12,
    width: '100%',
  },
  povItemWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  sparkIcon: {
    aspectRatio: 1,
    height: 12,
  },
  timeHrInfo: { color: colors.typography.onyx, textAlign: 'center' },
  timeInfo: { color: colors.typography.onyx },
  timeLeftInfo: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  wrapper: {
    marginBottom: dimensions[5],
    marginTop: dimensions[2],
  },
  youConnect: {
    textAlign: 'center',
  },
});

export default styles;
