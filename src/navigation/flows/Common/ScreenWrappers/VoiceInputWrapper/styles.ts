import {
  GTMaruFont,
  borderRadii,
  borderWidths,
  colors,
  dimensions,
} from '@foundation';
import { convertBase100ToHex } from '@utils';

import { StyleSheet } from 'react-native';

const stopBorder = '#BA25123D';
const textLineBg = '#D9D9D914';

const styles = StyleSheet.create({
  activeControls: {
    alignItems: 'center',
  },
  avatar: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 140,
  },
  avatarContainer: { gap: dimensions[3] },
  betaTag: {
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_1,
    borderRadius: borderRadii.full,
    color: colors.greenShades.gShadesGreen_8,
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[0.5],
  },
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: dimensions[10],
  },
  bgImage: {
    aspectRatio: 1.2,
    left: 0,
    opacity: 0.7,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bgWrap: StyleSheet.absoluteFillObject,
  botRiya: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 160,
  },
  buttonContainer: {
    borderColor: colors.primary.blueShadesBlue_0,
    borderTopWidth: 1,
    height: 68,
    justifyContent: 'center',
    paddingHorizontal: dimensions[3],
  },
  buttonItem: { flex: 1 },
  buttonNudgeWrap: {
    alignItems: 'center',
    position: 'relative',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  chatCallWrap: {
    ...StyleSheet.absoluteFillObject,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  confirmationModal: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[6],
  },
  confirmationOption: {
    paddingVertical: dimensions[2],
  },
  confirmationOptionText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  confirmationOptions: {
    gap: dimensions[1],
  },
  confirmationTitle: {
    textAlign: 'center',
  },
  connectedAvatarWrap: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
  },
  connectedInsideWrap: {
    flex: 1,
    justifyContent: 'space-between',
  },
  connectingText: {
    color: colors.typography.blueDisabled_2,
  },
  container: {
    flex: 1,
    width: '100%',
  },
  contentInside: {
    borderColor: colors.primary.blueShadesBlue_0,
    borderRadius: dimensions[10],
    borderWidth: borderWidths.normal,
    marginHorizontal: dimensions[4],
    overflow: 'hidden',
  },
  contentInsideWrap: {
    gap: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  contentIntroInsideWrap: {
    gap: dimensions[7],
    paddingTop: dimensions[6],
  },
  controllButton: {
    gap: dimensions[6],
  },
  curatingLottie: {
    height: dimensions[16],
    width: '100%',
  },
  descText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  divider: {
    backgroundColor: colors.typography.onyx,
    height: 1.2,
    opacity: 0.16,
  },
  endBlackText: {
    color: colors.typography.typoSecondary,
  },
  endText: {
    color: colors.typography.typoWhite,
  },
  flex1: {
    flex: 1,
  },
  footer: {
    borderRadius: dimensions[6],
    bottom: 30,
    flexDirection: 'column',
    gap: dimensions[2],
    left: dimensions[5],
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
    borderColor: colors.common.white + convertBase100ToHex(20),
    borderRadius: borderRadii.full,
    borderWidth: 1,
    height: dimensions[8],
    justifyContent: 'center',
  },
  iconTextWrap: {
    alignItems: 'center',
    gap: dimensions[3],
  },
  infoText: {
    color: colors.typography.typoSecondary,
  },
  infoText2: {
    color: colors.background.arcticBlue,
    textAlign: 'center',
  },
  insideWrap: {
    backgroundColor: colors.background.lightBlack,
    justifyContent: 'center',
  },
  intro: {
    width: '100%',
  },
  introInfo: {
    alignItems: 'center',
    gap: dimensions[1],
    paddingHorizontal: dimensions[4],
  },
  introSubtitleText: {
    fontFamily: GTMaruFont.Medium,
    textAlign: 'center',
    width: '100%',
  },
  introTileText: {
    color: colors.common.white,
    textAlign: 'center',
    width: '100%',
  },
  micAction: {
    alignItems: 'center',
    gap: dimensions[3],
    paddingVertical: dimensions[2],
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
  micNudgeWrap: {
    alignItems: 'center',
    bottom: 104,
    position: 'absolute',
    width: 110,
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
  pausedState: {
    flexDirection: 'row',
    gap: dimensions[15],
  },
  preConnectAvatarWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 85,
  },
  privateRecording: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(57),
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    marginTop: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  privateRecordingText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  privateRecordingTxt: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  privateRecordingWrap: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[8],
    justifyContent: 'center',
    marginHorizontal: -dimensions[4],
    marginTop: dimensions[2.5],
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
  shimmerContainer: {
    alignItems: 'center',
    // backgroundColor: colors.primary.blueShadesBlue_0,
    borderRadius: borderRadii.md,
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[3],
    width: '100%',
  },
  skipButton: {
    alignItems: 'center',
    backgroundColor: colors.common.white_8,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    marginBottom: dimensions[8],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  skipText: {
    color: colors.primary.blueShadesBlue_8,
    textAlign: 'center',
  },
  speakerNudge: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: dimensions[2],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  speakerNudgeCaret: {
    alignSelf: 'center',
    borderLeftColor: colors.common.transparent,
    borderLeftWidth: 6,
    borderRightColor: colors.common.transparent,
    borderRightWidth: 6,
    borderTopColor: colors.primary.yaleBlue,
    borderTopWidth: 6,
    height: 0,
    width: 0,
  },
  speakerNudgeText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  speakerNudgeWrap: {
    alignItems: 'center',
    bottom: 104,
    position: 'absolute',
    width: 300,
  },
  statusContainer: {
    alignItems: 'center',
    // backgroundColor: colors.primary.blueShadesBlue_0,
    borderRadius: borderRadii.md,
    height: dimensions[15],
    justifyContent: 'center',
    padding: dimensions[3],
    width: '100%',
  },
  statusText: {
    alignSelf: 'center',
    color: colors.typography.typoWhite,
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
  successContentWrap: { alignItems: 'center', gap: dimensions[8] },
  successLottie: {
    aspectRatio: 1,
    height: dimensions[25],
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
  textLine1View: {
    backgroundColor: textLineBg,
    borderRadius: 20,
    height: 10,
    width: '85%',
  },
  textLine2View: {
    backgroundColor: textLineBg,
    borderRadius: 20,
    height: 10,
    width: '70%',
  },
  tipWrapper: {
    alignSelf: 'center',
  },
  title: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.darkBackground_90,
    flex: 1,
  },
});

export default styles;
