import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';
const screenHeight = Dimensions.get('window').height;

const lightBlack = '#1B1B1B';

const styles = StyleSheet.create({
  byAI: {
    color: colors.common.white,
  },
  cardWrap: {
    borderRadius: borderRadii.lg,
    height: screenHeight * 0.58,
    overflow: 'hidden',
  },
  gradientBg: {
    borderRadius: borderRadii.lg,
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  gradientText: {
    overflow: 'visible',
  },
  infoWrap: { gap: dimensions[3] },
  insideWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.lg,
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'center',
    margin: 1,
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[8],
  },
  piLottie: {
    height: 132,
    width: 92,
  },
  swipeToUnlockText: { color: colors.typography.tDisabled },
  swipeToUnlockWrap: {
    backgroundColor: lightBlack,
    borderRadius: borderRadii.sm,
    gap: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[3],
  },
  userListRaw: {
    alignSelf: 'center',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
