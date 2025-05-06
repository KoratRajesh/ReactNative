import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const bg_color = '#184D70';

const styles = StyleSheet.create({
  emptyListWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    marginHorizontal: dimensions[3],
  },
  listWrapper: {
    gap: dimensions[4],
  },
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
  usersInfoWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingLeft: dimensions[4],
    paddingRight: dimensions[5],
  },
  usersNameText: { color: colors.primary.blueShadesBlue_6, flex: 1 },
  viewCountText: { color: colors.common.white },
  waitingInfoText: { color: colors.background.white, textAlign: 'center' },
  waitingLottie: { aspectRatio: 1, height: dimensions[12] },
  waitingLottieWrap: {
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    height: dimensions[12.5],
    width: dimensions[12.5],
  },
});

export default styles;
