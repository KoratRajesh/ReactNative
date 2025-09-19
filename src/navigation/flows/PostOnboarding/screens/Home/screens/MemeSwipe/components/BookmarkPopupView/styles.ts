import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black + convertBase100ToHex(60),
  },
  bookmarkIcon: {
    aspectRatio: 1,
    width: dimensions[10],
  },
  bookmarkInfo: {
    aspectRatio: 200 / 218,
    width: dimensions[50],
  },
  bookmarkPopup: {
    aspectRatio: 1,
    backgroundColor: colors.common.black + convertBase100ToHex(60),
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: dimensions[3],
  },
  bookmarkPopupView: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookmarksButton: {
    alignItems: 'center',
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  iconTab: {
    aspectRatio: 1,
    height: 40,
    left: 22,
  },
  tipWrapper: { left: 36, top: -4 },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  toolTipWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[5],
    justifyContent: 'center',
    padding: dimensions[4],
    paddingHorizontal: dimensions[5],
    position: 'absolute',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
