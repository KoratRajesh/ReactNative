import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Platform, StyleSheet } from 'react-native';

const SHADOW_COLOR = '#82a6bf';
const bg_color = '#5B5B5B';

const styles = StyleSheet.create({
  arcWrap: {
    height: dimensions[14],
    position: 'absolute',
    width: '100%',
  },
  blurListWrap: {
    paddingBottom: 600,
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[18],
  },
  blurredImage: {
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    flex: 1,
    overflow: 'hidden',
    width: '100%',
  },
  bottomInfo: { alignItems: 'center', gap: 32 },
  buttonWrapper: {
    alignItems: 'center',
    backgroundColor: bg_color + convertBase100ToHex(55),
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
  },
  cardTopWrap: {
    gap: 12,
    height: '46%',
    justifyContent: 'flex-end',
    width: '100%',
  },
  cardWrapper: {
    aspectRatio: 3 / 4,
    borderRadius: 16,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  chipText: { color: colors.monoVariants.chillGrey_5 },
  footerInfo: { color: colors.typography.onyx, flex: 1 },
  getProfilesWrap: { alignItems: 'center', gap: 12, height: 80 },
  getShortcut: { alignItems: 'center', gap: 12 },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    transform: [{ rotate: '180deg' }],
  },
  gradientBg: StyleSheet.absoluteFillObject,
  gradientText: {
    alignSelf: 'center',
    width: 220,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.background.arcticBlue,
    elevation: 4,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    shadowColor: SHADOW_COLOR,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.32,
    shadowRadius: 8,
  },
  headerEmptyImage: {
    bottom: 28,
    height: dimensions[40],
  },
  headerImage: {
    height: dimensions[15],
  },
  headerNoBg: {
    alignItems: 'center',
    paddingBottom: dimensions[3],
  },
  headingWrapper: {
    flex: 1,
  },
  imageOverlay: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  infoHeaderText: {
    color: colors.typography.vampireBlack,
    paddingHorizontal: dimensions[5],
    textAlign: 'center',
  },
  infoHeaderWrap: {
    gap: dimensions[4],
    paddingBottom: dimensions[2],
  },
  infoText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  infoWrap: {
    gap: Platform.OS === 'android' ? dimensions[5] : dimensions[8],
    height: '56%',
    paddingHorizontal: dimensions[5],
    top: 64,
  },
  introducing: {
    color: colors.typography.blueDisabled_2,
    textAlign: 'center',
  },
  listFooter: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderRadius: 16,
    gap: 12,
    marginVertical: 16,
    padding: 12,
  },
  listFooterInside: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  listHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 16,
  },
  listHeaderIcon: { aspectRatio: 1, height: 20 },
  listSeparator: { height: 24 },
  listWrap: {
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
  lockIconWrap: {
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.black + convertBase100ToHex(35),
    borderRadius: borderRadii.full,
    padding: 10,
    position: 'absolute',
  },
  matchRecToolTip: {
    aspectRatio: 1,
    height: 16,
  },
  matchText: { color: colors.background.tidalGreen },
  nameMatchInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nameText: { color: colors.common.white },
  notifyMeWrap: { alignSelf: 'center', width: 180 },
  profileImage: {
    height: '100%',
    width: '100%',
  },
  profileInfoWrap: {
    bottom: 16,
    gap: 12,
    left: 12,
    position: 'absolute',
    right: 12,
  },
  profileLeftChip: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  profileLeftText: {
    color: colors.typography.onyx,
  },
  pronounWrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  schmoozedYouTag: {
    alignItems: 'center',
    backgroundColor: colors.semantics.aquaGreenGreen_1,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    overflow: 'hidden',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
    position: 'absolute',
    right: dimensions[2],
    top: dimensions[2],
  },
  seeMoreProfiles: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    color: colors.primary.yaleBlue,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  shortcutCenterLogo: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderColor: colors.background.arcticBlue,
    borderRadius: 24,
    borderWidth: 6,
    bottom: -24,
    height: dimensions[22],
    position: 'absolute',
  },
  shortcutIntroLottie: {
    bottom: dimensions[29],
    height: dimensions[40],
    width: '100%',
  },
  swipeMore: { color: colors.typography.onyx, textAlign: 'center' },
  titleInfo: { gap: 12, width: '100%' },
  tooltipIcon: { aspectRatio: 1, height: 32 },
  topGradientBg: StyleSheet.absoluteFillObject,
  wrapper: {
    flex: 1,
  },
});

export default styles;
