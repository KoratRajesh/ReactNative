import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  lottie: {
    height: dimensions[8],
    width: dimensions[8],
  },
  overlay: StyleSheet.absoluteFillObject,
  reactionLottieWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(60),
    borderBottomWidth: borderWidths.normal,
    borderColor: colors.background.tidalGreen,
    borderTopWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
  },
  reactionText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  relateLottieWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(60),
    borderColor: colors.background.tidalGreen,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'column',
    gap: dimensions[3],
    justifyContent: 'center',
    paddingHorizontal: dimensions[8],
    paddingVertical: dimensions[3],
  },
  schmoozeLottieWrapper: {
    borderBottomLeftRadius: borderRadii.full,
    borderStartWidth: borderWidths.normal,
    borderTopLeftRadius: borderRadii.full,
    paddingEnd: dimensions[15],
  },
  schmoozeUnselectedLottieWrap: {
    backgroundColor: colors.common.black + convertBase100ToHex(16),
  },
  schmoozeWrape: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  selectedLottie: {
    aspectRatio: 1,
    height: dimensions[11],
  },
  sliderContainer: {
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.full,
    overflow: 'hidden',
    paddingVertical: dimensions[1.5],
    width: dimensions[3],
  },
  sliderItem: {
    borderRadius: 10,
    height: dimensions[0.5],
    marginVertical: 2,
    width: dimensions[1.5],
  },
  sliderList: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  snoozeLottieWrapper: {
    borderBottomRightRadius: borderRadii.full,
    borderEndWidth: borderWidths.normal,
    borderTopRightRadius: borderRadii.full,
    paddingStart: dimensions[12],
  },
  snoozeUnselectedLottieWrap: {
    backgroundColor: colors.common.black + convertBase100ToHex(16),
  },
  snoozeWrape: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
