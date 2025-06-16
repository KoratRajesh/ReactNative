import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const LEADERBOARD_BG = '#62ACDE1F';
const HEADER_BG = '#093858';

const styles = StyleSheet.create({
  backButton: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    justifyContent: 'center',
    width: dimensions[8],
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  blurList: {
    aspectRatio: 0.715,
    width: '100%',
  },
  blurListWrap: {
    backgroundColor: LEADERBOARD_BG,
    borderRadius: borderRadii.lg,
    gap: dimensions[5],
    marginHorizontal: dimensions[5],
    marginTop: dimensions[5],
    overflow: 'hidden',
  },
  forwardIcon: { top: 1 },
  headerWrapper: {
    alignItems: 'center',
    backgroundColor: HEADER_BG,
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  lastMonthInfoText: {
    color: colors.background.tidalGreen,
  },
  lastMonthInfoWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    padding: dimensions[6],
  },
  leaderboardBgGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  lockIcon: {
    backgroundColor: colors.primary.blueShadesBlue_8,
    borderRadius: borderRadii.full,
    padding: dimensions[2],
  },
  lockInfo: {
    alignItems: 'center',
    gap: dimensions[4],
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  loderWrap: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  lottie: { aspectRatio: 1, height: dimensions[15] },
  menuIcon: {
    marginLeft: 'auto',
    padding: dimensions[1],
    transform: [{ rotate: '90deg' }],
  },
  monthTitle: { color: colors.background.tidalGreen },
  shareCardWrapper: {
    left: -9999,
    position: 'absolute',
    top: -9999,
  },
  titleView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
  },
  topBG: {
    height: dimensions[35],
    left: 0,
    position: 'absolute',
    right: 0,
  },
  topRankInfoWrap: {
    backgroundColor: colors.divider.dividerBlueDiv,
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[6],
  },
  uploadAMemeText: {
    color: colors.background.white,
    paddingHorizontal: dimensions[5],
    textAlign: 'center',
  },
  usersListInsideWrap: {
    backgroundColor: LEADERBOARD_BG,
    borderRadius: borderRadii.lg,
    gap: dimensions[5],
    marginHorizontal: dimensions[5],
    marginTop: dimensions[5],
    paddingVertical: dimensions[5],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
