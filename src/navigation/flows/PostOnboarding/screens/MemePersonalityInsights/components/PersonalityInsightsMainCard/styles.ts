import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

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
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bullet: {
    color: colors.typography.onyx,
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
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[3],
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
  },
  gradientText: { flex: 1 },
  graphics: {
    height: dimensions[22],
    width: dimensions[22],
  },
  headerTitleWrap: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  insideWrap: { gap: dimensions[6] },
  mainText: {
    color: colors.common.white,
    paddingHorizontal: dimensions[4],
    textAlign: 'center',
  },
  rayLottie: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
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
  topIcon: {
    alignItems: 'center',
    height: dimensions[35],
    justifyContent: 'center',
    width: dimensions[35],
  },
  wrapper: {
    backgroundColor: colors.common.white + convertBase100ToHex(8),
    borderRadius: borderRadii.lg,
  },
});

export default styles;
