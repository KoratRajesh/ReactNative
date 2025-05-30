import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const bg_color = 'rgba(0,0,0,0.4)';
const styles = StyleSheet.create({
  bulletItem: {
    color: colors.typography.onyx,
    marginTop: dimensions[2],
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    elevation: 10,
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: dimensions[5],
    paddingTop: 16,
    position: 'absolute',
    right: 0,
    shadowColor: colors.common.black,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  contentContainerStyle: {
    gap: dimensions[4],
  },
  header: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
  infoHeader: {
    alignItems: 'center',
  },
  infoHeaderInside: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderRadius: borderRadii.sm,
    marginHorizontal: dimensions[5],
    padding: dimensions[3],
  },
  infoImage1: {
    aspectRatio: 0.75,
    borderRadius: borderRadii.md,
    height: 212,
  },
  infoImage2: {
    height: 212,
  },
  infoImageWrap: {
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'center',
  },
  infoText: {
    color: colors.greenShades.gShadesGreen_3,
    textAlign: 'center',
  },
  insideWrap: {
    gap: dimensions[4],
  },
  instructionImage: {
    borderTopRightRadius: borderRadii['sm'],
    height: dimensions[15],
    position: 'absolute',
    right: -16,
    top: -4,
    width: dimensions[14],
  },
  instructionNoteWrap: {
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  instructionWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii['sm'],
    marginTop: dimensions[2],
    overflow: 'hidden',
    padding: dimensions[4],
    width: '100%',
  },
  instructions: { marginHorizontal: dimensions[5] },
  iosInstructions: { gap: dimensions[5], paddingHorizontal: dimensions[5] },
  makeSureText: { textAlign: 'center' },
  policyWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    marginTop: dimensions[5],
  },
  retake: {
    alignSelf: 'center',
    marginTop: dimensions[2],
  },
  tooltipIcon: { aspectRatio: 1.33, height: 14 },
  userImageBg: {
    backgroundColor: bg_color,
    ...StyleSheet.absoluteFillObject,
  },
  userImageWrapper: {
    aspectRatio: 0.75,
    borderRadius: 16,
    borderWidth: 2.4,
    overflow: 'hidden',
  },
  viewPrivacyPolicy: {
    color: colors.primary.yaleBlue,
  },
  warning: {
    bottom: 8,
    height: 20,
    position: 'absolute',
    right: 8,
    width: 20,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
