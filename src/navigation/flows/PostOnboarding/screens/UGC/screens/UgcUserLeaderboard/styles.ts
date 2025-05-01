import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const LEADERBOARD_BG = '#62ACDE1F';
const HEADER_BG = '#093858';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'center',
    backgroundColor: HEADER_BG,
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  lastMonthInfoText: { color: colors.background.tidalGreen },
  lastMonthInfoWrap: {
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    padding: dimensions[6],
  },
  leaderboardBgGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  listWrapper: {
    gap: dimensions[4],
  },
  menuIcon: {
    marginLeft: 'auto',
    padding: dimensions[1],
    transform: [{ rotate: '90deg' }],
  },
  monthTitle: { color: colors.background.tidalGreen },
  myRankTile: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    paddingVertical: dimensions[1],
  },
  profilePic: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[6],
  },
  rankBadge: {
    aspectRatio: 1,
    height: dimensions[6],
    position: 'absolute',
  },
  rankInfoView: {
    alignItems: 'center',
    aspectRatio: 1,
    height: dimensions[6.5],
    justifyContent: 'center',
  },
  rankNumberText: { color: colors.typography.blueDisabled_2 },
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
  usersInfoWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
  usersListInsideWrap: {
    backgroundColor: LEADERBOARD_BG,
    borderRadius: borderRadii.lg,
    gap: dimensions[5],
    marginHorizontal: dimensions[5],
    marginTop: dimensions[5],
    paddingVertical: dimensions[5],
  },
  usersNameText: { color: colors.primary.blueShadesBlue_6, flex: 1 },
  viewCountText: { color: colors.common.white },
  wrapper: {
    flex: 1,
  },
});

export default styles;
