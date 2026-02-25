import { GTMaruFont, borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const stopBorder = '#BA25123D';

const styles = StyleSheet.create({
  activeControls: {
    alignItems: 'center',
    gap: dimensions[2],
    paddingTop: dimensions[10],
  },
  avatar: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 180,
  },
  avatarContainer: { gap: dimensions[1] },
  betaTag: {
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_1,
    borderRadius: borderRadii.full,
    color: colors.greenShades.gShadesGreen_8,
    marginBottom: dimensions[0.5],
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[0.5],
  },
  bg1Gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: dimensions[10],
  },
  bg2Gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: dimensions[10] + 1,
  },
  bgWrap: StyleSheet.absoluteFillObject,
  botRiya: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 180,
  },
  bottomContainer: {
    bottom: 0,
    left: 0,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
    position: 'absolute',
    right: 0,
  },
  connecting: {
    paddingTop: dimensions[12],
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
  },
  contentInside: {
    borderRadius: dimensions[10],
    justifyContent: 'center',
    minHeight: 440,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  contentInsideWrap: {
    gap: dimensions[3],
  },
  contentIntroInside: {
    borderRadius: dimensions[10],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  contentIntroInsideWrap: {
    gap: dimensions[3],
    paddingVertical: dimensions[18],
  },

  contentWrap: {
    marginHorizontal: dimensions[5],
    marginTop: dimensions[5],
    padding: 2,
  },
  curatingLottie: {
    height: dimensions[16],
    width: '100%',
  },
  divider: {
    backgroundColor: colors.typography.onyx,
    height: 1.2,
    opacity: 0.16,
  },
  flowerBorder: {
    alignItems: 'center',
    borderRadius: 75,
    height: 150,
    justifyContent: 'center',
    width: 150,
  },
  footer: {
    backgroundColor: colors.common.black,
    borderRadius: dimensions[6],
    bottom: 30,
    flexDirection: 'column',
    gap: dimensions[2],
    left: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    position: 'absolute',
    right: dimensions[5],
  },
  footerIconWrap: {
    paddingTop: 2.5,
  },
  footerInfoWrap: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  footerText: {
    color: colors.typography.onyx,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    left: 0,
    paddingHorizontal: dimensions[6],
    paddingTop: dimensions[4],
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 2,
  },
  headerIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.typography.blueDivText,
    borderRadius: borderRadii.full,
    borderWidth: 1,
    height: dimensions[8],
    justifyContent: 'center',
  },
  infoText: {
    color: colors.typography.typoSecondary,
  },
  intro: {
    left: 0,
    position: 'absolute',
    right: 0,
  },
  introInfo: {
    alignItems: 'center',
    gap: dimensions[2],
    marginBottom: dimensions[2],
  },
  introSubtitleText: {
    fontFamily: GTMaruFont.Medium,
    paddingHorizontal: dimensions[10],
    textAlign: 'center',
    width: '100%',
  },
  introTileText: {
    color: colors.common.white,
    paddingHorizontal: dimensions[10],
    textAlign: 'center',
    width: '100%',
  },
  micAction: {
    alignItems: 'center',
    gap: dimensions[3],
    paddingTop: dimensions[10],
  },
  micButton: {
    alignItems: 'center',
  },
  micIcon: {
    aspectRatio: 1,
    height: dimensions[8],
  },
  micIconInner: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.greenShades.gShadesGreen_9,
    borderRadius: 35,
    height: dimensions[15],
    justifyContent: 'center',
  },
  muteUnmuteIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.background.iconGreyBackground,
    borderRadius: 35,
    height: dimensions[15],
    justifyContent: 'center',
    width: dimensions[15],
  },
  pauseButton: {
    alignItems: 'center',
    backgroundColor: colors.red,
    borderRadius: 30,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  pauseLabel: {
    color: colors.primary.yaleBlue,
    marginTop: 8,
  },
  pausedControls: {
    gap: dimensions[4],
  },
  pausedState: {
    flexDirection: 'row',
    gap: dimensions[15],
  },
  resumeButton: {},
  saveButton: {
    flex: 1,
  },
  saveIconInner: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.greenShades.gShadesGreen_9,
    borderRadius: borderRadii.full,
    height: dimensions[15],
    justifyContent: 'center',
    width: dimensions[15],
  },
  skipButton: {
    alignItems: 'center',
    backgroundColor: colors.common.black_20,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    marginLeft: 'auto',
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  skipText: {
    color: colors.background.tidalGreen,
    textAlign: 'center',
  },
  statusContainer: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderRadius: borderRadii.md,
    height: dimensions[15],
    justifyContent: 'center',
    padding: dimensions[3],
    width: '100%',
  },
  statusText: {
    color: colors.typography.blueDisabled_2,
  },
  stopIcon: {
    backgroundColor: colors.semantics.typoRed,
    borderColor: stopBorder,
    borderRadius: 6,
    borderWidth: 6,
    height: 30,
    width: 30,
  },
  streamingTextContainer: {
    padding: 0,
    width: '100%',
  },
  successLottie: {
    aspectRatio: 1,
    height: dimensions[20],
  },
  successOverlay: {
    gap: dimensions[8],
    paddingHorizontal: dimensions[5],
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  tipWrapper: {
    alignSelf: 'center',
  },
  title: {
    color: colors.common.white,
    textAlign: 'center',
  },
  whiteText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
});

export default styles;
