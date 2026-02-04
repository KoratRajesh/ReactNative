import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  dmCards: {
    flexDirection: 'row',
    gap: dimensions[4],
    marginTop: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
  dmMessageCardWrap: {
    alignItems: 'center',
    borderRadius: borderRadii.md,
    borderWidth: 1.6,
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    height: dimensions[13],
    justifyContent: 'center',
    overflow: 'hidden',
  },
  giftIcon: {
    alignSelf: 'center',
    height: 80,
    width: 82,
  },
  gradient: StyleSheet.absoluteFillObject,
  header: {
    alignItems: 'center',
    flexDirection: 'column',
    gap: dimensions[6],
    paddingHorizontal: 20,
  },
  moreButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    marginTop: dimensions[4],
    padding: dimensions[2],
  },
  moreText: {
    color: colors.primary.yaleBlue,
  },
  platform: {
    color: colors.primary.yaleBlue,
  },
  platformIcon: {
    aspectRatio: 1,
    height: dimensions[5],
  },
  progressBar: {
    flex: 1,
  },
  progressBarWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    flexDirection: 'row',
    gap: dimensions[2],
    height: 30,
    padding: dimensions[2],
  },
  progressCount: {
    height: 15,
  },
  refferInfo: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.lg - 1.2,
    flex: 1,
    gap: dimensions[4],
    padding: dimensions[3],
    paddingTop: dimensions[4],
  },
  refferInfoWrap: {
    borderRadius: borderRadii.lg,
    flex: 1,
    marginHorizontal: dimensions[10],
    marginTop: dimensions[6],
    overflow: 'hidden',
    padding: 1.2,
  },
  rewardIcon: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 16,
  },
  rewardText: {
    color: colors.greenShades.gShadesGreen_3,
  },
  rewardWrap: {
    alignItems: 'center',
    paddingVertical: dimensions[1],
    width: '100%',
  },
  wrapper: {
    paddingBottom: dimensions[6],
  },
});

export default styles;
