import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const DAYS_INFO_TEXT = '#7CD1E1';
const SINCE_INFO_TEXT = '#81A0A8';

const styles = StyleSheet.create({
  arcticBlue: {
    color: colors.background.arcticBlue,
    textAlign: 'center',
  },
  bgOverlay: StyleSheet.absoluteFillObject,
  borderGradient: { ...StyleSheet.absoluteFillObject, borderRadius: 40 },
  bottomContainer: {
    gap: 20,
    paddingHorizontal: dimensions[5],
  },
  carouselItem: {
    alignItems: 'center',
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[1],
    height: 52,
    justifyContent: 'center',
    overflow: 'hidden',
    width: '100%',
  },
  daysInfoText: {
    color: DAYS_INFO_TEXT,
    textAlign: 'center',
  },
  daysInfoWrap: {
    height: 34,
    justifyContent: 'center',
    width: '100%',
  },
  exicitedDoge: {
    aspectRatio: 1,
    height: dimensions[15],
    position: 'absolute',
  },
  grayText: {
    color: SINCE_INFO_TEXT,
    textAlign: 'center',
  },
  green9Text: {
    color: colors.greenShades.gShadesGreen_9,
    textAlign: 'center',
  },
  greenText: {
    color: colors.background.tidalGreen,
    textAlign: 'center',
  },
  headerIcon: {
    height: dimensions[4],
    top: 2,
    width: dimensions[9.5],
  },
  headerWrap: {
    left: 20,
    position: 'absolute',
    top: 0,
    zIndex: 2,
  },
  image: {
    height: 184,
    width: '100%',
  },
  infoView: {
    backgroundColor: colors.common.black,
    borderRadius: 40,
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
  infoViewWrap: {
    marginTop: 53,
    padding: 1.2,
    width: '100%',
  },
  infoWrap: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
  insideWrap: {
    flex: 1,
    gap: dimensions[8],
  },
  matchInfoItem: { gap: dimensions[4] },
  matchesInfoWrap: {
    alignItems: 'center',
    gap: dimensions[4],
  },
  otherInfoWrap: { alignItems: 'center', paddingTop: dimensions[5] },
  productsRow: {
    height: 36,
  },
  sinceText: {
    color: SINCE_INFO_TEXT,
    paddingBottom: 21,
    paddingTop: 18,
    textAlign: 'center',
  },
  timerWrap: {
    aspectRatio: 1,
    height: dimensions[8],
  },
  topWrap: {
    height: 200,
    width: '100%',
  },
  userPhoto: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[20],
  },
  userPhotoWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    bottom: 0,
    gap: dimensions[3],
    position: 'absolute',
  },
  whiteText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    backgroundColor: colors.common.black,
    flex: 1,
    paddingBottom: dimensions[7],
  },
});

export default styles;
