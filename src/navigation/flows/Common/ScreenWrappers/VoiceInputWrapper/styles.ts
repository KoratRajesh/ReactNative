import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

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
  bg1Gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: dimensions[10],
  },
  bg2Gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: dimensions[10] + 1,
  },
  bgWrap: StyleSheet.absoluteFillObject,
  bottomContainer: {
    bottom: 0,
    left: 0,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
    position: 'absolute',
    right: 0,
  },
  container: {
    width: '100%',
  },
  contentInside: {
    borderRadius: dimensions[10],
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
    padding: 2,
  },
  flowerBorder: {
    alignItems: 'center',
    borderRadius: 75,
    height: 150,
    justifyContent: 'center',
    width: 150,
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
  introInfo: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  introSubtitleText: {
    fontFamily: GTMaruFont.Medium,
    textAlign: 'center',
  },
  introTileText: { color: colors.common.white, textAlign: 'center' },
  micAction: {
    alignItems: 'center',
    gap: dimensions[3],
  },
  micButton: {
    alignItems: 'center',
    paddingTop: dimensions[10],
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
    gap: dimensions[3],
  },
  resumeButton: {},
  resumeIconInner: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.white_17,
    borderRadius: 35,
    height: dimensions[15],
    justifyContent: 'center',
    width: dimensions[15],
  },
  saveButton: {
    flex: 1,
  },
  saveIconInner: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.others.fluorescentYellow,
    borderRadius: 35,
    height: dimensions[15],
    justifyContent: 'center',
    width: dimensions[15],
  },
  skipButton: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    borderColor: colors.divider.dividerDark,
    borderRadius: 16,
    borderWidth: 1.2,
    height: 52,
    justifyContent: 'center',
  },
  skipText: {
    color: colors.common.white,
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
  streamingTextContainer: {
    padding: 0,
    width: '100%',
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
