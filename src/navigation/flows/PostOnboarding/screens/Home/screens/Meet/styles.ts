import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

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
    aspectRatio: 1.36,
    left: 0,
    opacity: 0.7,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bgOverlay: StyleSheet.absoluteFillObject,
  contentWrapper: {
    flex: 1,
  },
  curatedTitleText: {
    paddingRight: 2,
    textAlign: 'center',
  },
  curatedTitleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    marginTop: dimensions[2],
  },
  emptyStateWrapper: {
    flex: 1,
    gap: dimensions[3],
  },
  footerText: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.common.white_8,
    borderRadius: borderRadii.full,
    color: colors.typography.blueDisabled,
    marginHorizontal: dimensions[5],
    marginVertical: dimensions[5],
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
    paddingBottom: dimensions[2],
  },
  headerContainer: {
    gap: dimensions[6],
  },
  headerWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: dimensions[3],
    width: '100%',
  },
  headingWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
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
  reactedAllprofilesWrap: {
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
    paddingTop: dimensions[5],
  },
  reactedtoallprofiles: {
    color: colors.background.arcticBlue,
    marginBottom: dimensions[6],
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
    backgroundColor: colors.typography.vampireBlack + convertBase100ToHex(38),
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: dimensions[5],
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
  wrapper: {
    flex: 1,
  },
});

export default styles;
