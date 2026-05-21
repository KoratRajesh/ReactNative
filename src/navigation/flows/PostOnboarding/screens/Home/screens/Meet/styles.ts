import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  betaTag: {
    backgroundColor: colors.typography.vampireBlack,
    borderRadius: borderRadii.full,
    color: colors.background.tidalGreen,
    paddingHorizontal: dimensions[1],
    paddingVertical: dimensions[0.5],
  },
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bgOverlay: StyleSheet.absoluteFillObject,
  contentWrapper: {
    flex: 1,
  },
  curatedTitleText: {
    // borderWidth: 1,
    // textAlign: 'center',
    alignSelf: 'center',
  },
  curatedTitleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  emptyStateWrapper: {
    flex: 1,
    gap: dimensions[3],
  },

  flexOne: { flex: 1 },
  footerText: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.common.white_8,
    borderRadius: borderRadii.full,
    color: colors.typography.blueDisabled,
    marginHorizontal: dimensions[5],
    marginVertical: dimensions[6],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
    textAlign: 'center',
  },
  footerUpdateText: {
    color: colors.typography.typoSecondary,
    marginBottom: dimensions[8],
    paddingHorizontal: dimensions[10],
    textAlign: 'center',
  },
  footerWrapper: {},
  greenTick: {
    height: dimensions[11],
    marginBottom: dimensions[3],
    width: dimensions[11],
  },
  haveFeedback: {
    alignItems: 'center',
    marginTop: dimensions[3],
  },
  haveFeedbackText: { color: colors.background.tidalGreen },
  header: {
    alignItems: 'center',
    paddingBottom: dimensions[4],
  },
  headerContainer: {
    gap: dimensions[2],
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  leftLeaf: {
    height: 20,
    width: 8,
  },
  listContent: {
    gap: dimensions[7],
    paddingBottom: dimensions[25],
  },
  listWrapper: {
    flex: 1,
    gap: dimensions[5],
  },
  microIconWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.common.white_11,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    bottom: 12,
    height: dimensions[8],
    justifyContent: 'center',
    position: 'absolute',
    right: 20,
  },
  noMatchScrollStyle: { flex: 1, gap: 12 },
  reactedAllprofilesWrap: {
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
    paddingTop: dimensions[5],
  },
  reactedtoallprofiles: {
    color: colors.background.arcticBlue,
    marginBottom: dimensions[6],
    marginTop: dimensions[4],
    paddingHorizontal: dimensions[7],
    textAlign: 'center',
  },
  religiousBeliefs: { alignSelf: 'center', aspectRatio: 1, height: 52 },
  revealedProfileAvatar: {
    borderColor: colors.typography.vampireBlack,
    borderRadius: 12,
    borderWidth: 1,
    height: 24,
    width: 24,
  },
  revealedProfileAvatarOverlap: {
    marginLeft: -dimensions[4],
  },
  revealedProfilesButton: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: dimensions[5],
    marginTop: dimensions[5],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  revealedProfilesLeftContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  revealedProfilesText: {
    color: colors.typography.blueDisabled,
  },
  rightLeaf: {
    height: 20,
    transform: [{ scaleX: -1 }],
    width: 8,
  },
  scrollContentPadding: { paddingBottom: 80 },
  settingModal: {
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderRadius: dimensions[8],
    padding: 0,
  },
  settingModalMainContainer: {
    paddingHorizontal: dimensions[5],
  },
  settingsIcon: {
    borderColor: colors.common.white_17,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    padding: dimensions[2],
  },
  wrapper: {
    backgroundColor: colors.primary.blueShadesBlue_0,
    flex: 1,
  },
});

export default styles;
