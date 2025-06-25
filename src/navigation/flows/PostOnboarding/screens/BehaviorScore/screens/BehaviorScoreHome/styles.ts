import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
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
  infoText: {
    color: colors.background.white,
  },
  infoTitleView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoViewInside: {
    flex: 1,
    gap: dimensions[1],
  },
  meterIcon: {
    aspectRatio: 1,
    height: dimensions[5],
  },
  progressView: {
    aspectRatio: 1,
    backgroundColor: colors.red,
    height: dimensions[30],
  },
  progrssInfo: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_1,
    paddingTop: dimensions[12],
  },
  scInsideWrap: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  scoreLogicText: {
    color: colors.greenShades.gShadesGreen_3,
    textAlign: 'center',
  },
  scoreLogicView: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderTopLeftRadius: borderRadii.md,
    borderTopRightRadius: borderRadii.md,
    bottom: 0,
    left: 0,
    paddingBottom: dimensions[6],
    paddingTop: dimensions[3],
    position: 'absolute',
    right: 0,
  },
  scoringCriteriaWrap: {
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[7],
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
  wrapper: {
    flex: 1,
  },
});

export default styles;
