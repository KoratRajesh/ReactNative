import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  lottie: {
    height: dimensions[8],
    width: dimensions[8],
  },
  overlay: StyleSheet.absoluteFillObject,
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
  schmoozeInsideWrape: {
    alignItems: 'flex-end',
    paddingVertical: dimensions[1],
    rowGap: dimensions[8],
  },
  schmoozeLottieWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(60),
    borderBottomLeftRadius: borderRadii.full,
    borderBottomWidth: borderWidths.normal,
    borderColor: colors.background.tidalGreen,
    borderStartWidth: borderWidths.normal,
    borderTopLeftRadius: borderRadii.full,
    borderTopWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingEnd: dimensions[7],
    padding: dimensions[2],
  },
  schmoozeUnselectedLottieWrap: {
    backgroundColor: colors.common.black + convertBase100ToHex(16),
  },
  selectedLottie: {
    height: dimensions[10],
    width: dimensions[10],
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
  snoozeInsideWrape: {
    alignItems: 'flex-start',
    gap: dimensions[8],
    paddingVertical: dimensions[1],
  },
  snoozeLottieWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(60),
    borderBottomRightRadius: borderRadii.full,
    borderBottomWidth: borderWidths.normal,
    borderColor: colors.background.tidalGreen,
    borderEndWidth: borderWidths.normal,
    borderTopRightRadius: borderRadii.full,
    borderTopWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
    paddingStart: dimensions[7],
  },
  snoozeUnselectedLottieWrap: {
    backgroundColor: colors.common.black + convertBase100ToHex(16),
  },
  snoozeWrape: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
