import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  freeGiftWrap: {
    justifyContent: 'center',
  },
  freePoke: {
    height: 80,
    width: 82,
  },
  friendsList: {
    flexDirection: 'row',
    height: 32,
    marginBottom: 8,
  },
  friendsListIcon: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: '100%',
  },
  giftIcon: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 20,
    position: 'absolute',
  },
  giftIconWrap: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    height: 40,
    justifyContent: 'center',
    marginBottom: 8,
  },
  gradientBg: StyleSheet.absoluteFillObject,
  info: { color: colors.typography.onyx },
  infoWrap: {
    flex: 1,
    padding: dimensions[2],
  },
  insideWrap: {
    flexDirection: 'row',
  },
  inviteFriend: {
    height: 88,
    width: 70,
  },
  progressWrapper: {
    borderRadius: borderRadii.full,
    height: dimensions[10],
    overflow: 'hidden',
  },
  titleTextContainer: {
    gap: dimensions[1],
  },
  wrapper: {
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.md,
    borderWidth: 1,
    gap: dimensions[2],
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: dimensions[2],
  },
});

export default styles;
