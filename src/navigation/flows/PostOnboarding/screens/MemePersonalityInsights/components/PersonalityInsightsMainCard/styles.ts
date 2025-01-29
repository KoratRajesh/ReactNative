import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';
const { height } = Dimensions.get('window');

const styles = StyleSheet.create({
  backgroundOverlay: {
    alignItems: 'center',
    borderRadius: 16,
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
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 8,
    paddingVertical: 12,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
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
    borderRadius: dimensions[5],
    height: height / 2,
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  gradientText: { flex: 1 },
  graphics: {
    height: 88,
    width: 88,
  },
  headerTitleWrap: {
    flexDirection: 'row',
    gap: 12,
  },
  insideWrap: { gap: 24 },
  mainText: {
    color: colors.common.white,
    paddingHorizontal: 16,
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
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  suggestionText: {
    color: colors.typography.tDisabled,
  },
  suggestionTextWrap: {
    paddingTop: dimensions[4],
  },
  topIcon: {
    alignItems: 'center',
    height: 140,
    justifyContent: 'center',
    width: 140,
  },
  wrapper: {
    backgroundColor: colors.common.white + convertBase100ToHex(8),
    borderRadius: borderRadii.lg,
  },
});

export default styles;
