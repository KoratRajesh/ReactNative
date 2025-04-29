import { borderRadii, colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const LEADERBOARD_BG = '#62ACDE1F';
const HEADER_BG = '#093858';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
  },
  engagementTitle: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  headerWrapper: {
    alignItems: 'center',
    backgroundColor: HEADER_BG,
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  iconStateWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  lableText: { color: colors.typography.onyx },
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
  leaves: {
    height: dimensions[7],
    width: dimensions[3],
  },
  listWrapper: {
    gap: dimensions[4],
  },
  menuIcon: {
    marginLeft: 'auto',
    padding: dimensions[1],
    transform: [{ rotate: '90deg' }],
  },
  menuOption: {
    paddingVertical: dimensions[4],
  },
  menuSheetWrap: {
    paddingHorizontal: dimensions[5],
  },
  monthTitle: { color: colors.background.tidalGreen },
  myRankTile: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    paddingVertical: dimensions[1],
  },
  optionText: { color: colors.typography.vampireBlack },
  profilePic: {
    aspectRatio: 1,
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
  sepratorView: {
    backgroundColor: colors.divider.dividerBlueDiv,
    width: 1.2,
  },
  statsDetailsWrap: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[2],
  },
  statsInsideWrap: {
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.md,
    gap: dimensions[3],
    padding: dimensions[3],
  },
  statsValueText: {
    color: colors.primary.blueShadesBlue_3,
  },
  statsValuesView: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  statsWrap: {
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[8],
  },
  titleView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
  },
  usersInfoWrap: {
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
  usersReached: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  viewCountText: { color: colors.common.white },
  wrapper: {
    flex: 1,
  },
});

export default styles;
