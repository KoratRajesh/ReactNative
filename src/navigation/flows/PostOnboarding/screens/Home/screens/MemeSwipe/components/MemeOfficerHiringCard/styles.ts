import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  buttonWrapper: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderColor: colors.typography.onyx,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.normal,
    padding: dimensions[4],
    width: '65%',
  },
  flipLeaf: { transform: [{ scaleX: -1 }] },
  headerWrap: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  hiringText: { color: colors.background.tidalGreen },
  infoInside: { alignItems: 'center', gap: dimensions[4] },
  infoWrap: { alignItems: 'center', gap: dimensions[9], width: '100%' },
  knowMoreNormal: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderColor: colors.primary.blueShadesBlue_6,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.normal,
    paddingVertical: dimensions[4],
    width: '65%',
  },
  knowMoreSmall: {
    width: '50%',
  },
  mainWrapper: {
    height: '100%',
    width: '100%',
  },
  memeOfficerText: { color: colors.background.tidalGreen },
  normalContentWrapper: {
    alignItems: 'center',
    gap: dimensions[11],
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    bottom: 0,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  smallContentWrapper: {
    alignItems: 'center',
    gap: dimensions[7],
  },
  surprisedFace: {
    alignSelf: 'center',
    aspectRatio: 1.488,
    flex: 1,
    maxHeight: 170,
  },
  thinkYour: {
    color: colors.background.white,
    textAlign: 'center',
  },
  wrapper: {
    borderRadius: borderRadii.lg,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: dimensions[5],
  },
  youCanBecome: {
    color: colors.background.white,
    textAlign: 'center',
  },
});

export default styles;
