import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';
import { convertBase100ToHex } from '@utils';

const pinkColor = '#FFDAE7';
const styles = StyleSheet.create({
  backgroundOverlay: {
    alignItems: 'center',
    borderRadius: borderRadii.md,
    flex: 1,
    justifyContent: 'center',
  },
  bgImage: {
    bottom: 0,
    left: 0,
    opacity: 0.5,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bottomInfo: { gap: dimensions[2] },
  bullet: {
    color: colors.typography.tDisabled,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.xs,
    flex: 1,
    marginHorizontal: dimensions[2],
    paddingVertical: dimensions[3],
  },
  buttonContainer: {
    backgroundColor: colors.common.white + convertBase100ToHex(8),
    borderBottomLeftRadius: borderRadii.lg,
    borderBottomRightRadius: borderRadii.lg,
    zIndex: 0,
  },
  buttonInsideWrap: {
    alignItems: 'center',
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  buttonText: {
    color: colors.typography.tDisabled,
  },
  buttonWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
  },
  card: {
    borderRadius: borderRadii.lg,
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
    zIndex: 1,
  },
  gradientText: {
    flex: 1,
    overflow: 'visible',
  },
  graphics: {
    height: dimensions[25],
  },
  headerTitleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  infoWrap: {
    gap: dimensions[6],
    paddingVertical: dimensions[6],
  },
  mainText: {
    color: colors.common.white,
    paddingHorizontal: dimensions[4],
    textAlign: 'center',
  },
  motherDayTagText: { color: pinkColor },
  motherDayTagWrap: {
    backgroundColor: colors.common.black + convertBase100ToHex(42),
    borderRadius: borderRadii.full,
    marginRight: 'auto',
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[1],
  },
  rayLottie: {
    height: dimensions[36],
    position: 'absolute',
    width: dimensions[36],
  },
  shareButton: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack + convertBase100ToHex(10),
    borderRadius: borderRadii.full,
    height: dimensions[7],
    justifyContent: 'center',
    width: dimensions[7],
  },
  shareCard: {
    borderTopLeftRadius: borderRadii.lg,
    borderTopRightRadius: borderRadii.lg,
    overflow: 'hidden',
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[5],
  },
  shareWrapper: {
    backgroundColor: colors.secondary.flashWhite,
    borderRadius: borderRadii.lg,
  },
  suggestionText: {
    color: colors.typography.tDisabled,
  },
  suggestionTextWrap: {
    paddingTop: dimensions[4],
  },
  tipWrapper: {
    bottom: dimensions[8.5],
    position: 'absolute',
    right: dimensions[4],
  },
  toolTipTextWrapper: {
    backgroundColor: colors.common.white + convertBase100ToHex(14),
    borderRadius: borderRadii.sm,
    padding: dimensions[2],
  },
  tooltipText: { color: colors.common.white },
  tooltipWrapper: {
    position: 'absolute',
  },
  topIcon: {
    height: dimensions[25],
  },
  wrapper: {
    borderRadius: borderRadii.lg,
    flexGrow: 1,
    justifyContent: 'center',
  },
});

export default styles;
