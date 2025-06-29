import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  flagLottieWrapper: {
    flexDirection: 'row',
    gap: dimensions[10],
    justifyContent: 'center',
  },
  flagvibeChip: {
    backgroundColor: colors.semantics.cinnamonRedRed_2,
    borderColor: colors.primary.blueShadesBlue_1,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thick,
    bottom: 0,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
    position: 'absolute',
  },
  flagvibeText: {
    color: colors.semantics.cinnamonRed,
  },
  greenRedFlagLottie: {
    height: 152,
    width: 100,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_1,
    flexDirection: 'row',
    gap: dimensions[4],
    left: 0,
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    right: 0,
    zIndex: 2,
  },
  heartDivider: {
    alignSelf: 'center',
    height: 5,
    width: dimensions[40],
  },
  infoText: {
    color: colors.background.white,
  },
  infoTitleView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoViewInside: {
    flex: 1,
    gap: dimensions[1.5],
  },
  progressBg: { ...StyleSheet.absoluteFillObject },
  progressRingContainer: {
    alignItems: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[30],
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  progressText: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  progressWrapper: {
    alignItems: 'center',
    paddingBottom: dimensions[3],
  },
  progrssInfo: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_1,
    gap: dimensions[7],
    paddingTop: dimensions[14],
  },
  scoreLogicText: {
    color: colors.greenShades.gShadesGreen_3,
    textAlign: 'center',
  },
  scoreLogicView: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderTopLeftRadius: borderRadii.md,
    borderTopRightRadius: borderRadii.md,
    paddingBottom: dimensions[6],
    paddingTop: dimensions[3],
  },
  scrollContentStyle: {
    gap: dimensions[6],
    paddingBottom: dimensions[10],
  },
  textlottie: {
    flex: 1,
    height: 16,
    maxWidth: 174,
  },
  tipsToBecome: {
    backgroundColor: colors.common.white + convertBase100ToHex(16),
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[3],
    marginBottom: dimensions[5],
    marginHorizontal: dimensions[5],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  title: {
    color: colors.typography.blueDisabled,
    flex: 1,
    textAlign: 'center',
  },
  whatWantToBe: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[1],
    marginHorizontal: dimensions[5],
    paddingVertical: dimensions[4],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
