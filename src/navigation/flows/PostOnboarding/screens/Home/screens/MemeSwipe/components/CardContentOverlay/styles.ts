import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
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
    color: colors.background.tidalGreen,
    textAlign: 'center',
  },
  relateLottieWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(60),
    borderColor: colors.background.tidalGreen,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'column',
    gap: dimensions[1.5],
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
  schmoozeWrape: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  selectedIcon: {
    aspectRatio: 1,
    height: dimensions[11],
  },
  snoozeLottieWrapper: {
    borderBottomRightRadius: borderRadii.full,
    borderEndWidth: borderWidths.normal,
    borderTopRightRadius: borderRadii.full,
    paddingStart: dimensions[12],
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
