import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  stroke,
} from '@foundation';
import { convertBase100ToHex } from '@utils';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  allInsiteTitle: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  allInsiteWrap: { gap: 12 },
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  cardsWrap: {
    gap: 24,
    justifyContent: 'center',
    paddingTop: dimensions[5],
    zIndex: 1,
  },
  chip: {
    backgroundColor: colors.common.white + convertBase100ToHex(20),
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['full'],
    padding: dimensions[2],
  },
  chipText: {
    color: colors.typography.tDisabled,
  },
  closeButton: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    justifyContent: 'center',
    width: dimensions[8],
  },
  dividerBlue: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: stroke['md'],
  },
  dividerWhite: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
  },
  emptyDataWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'center',
  },
  footerOverlay: {
    alignItems: 'center',
    bottom: 0,
    height: '10%',
    justifyContent: 'center',
  },
  footerText: {
    color: colors.common.white,
    opacity: 0.8,
  },
  headerInfoText: {
    color: colors.typography.tDisabled,
  },
  headerOverlay: {
    height: '15%',
    justifyContent: 'center',
    top: 0,
  },
  headerTitleText: {
    color: colors.common.white,
  },
  headerWrap: {
    left: 0,
    position: 'absolute',
    right: 0,
  },
  insideWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    paddingTop: dimensions[20],
  },
  listItem: {
    paddingVertical: dimensions[5],
  },
  menuWrapper: {
    elevation: dimensions[1],
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[4],
    paddingLeft: dimensions[5],
    shadowColor: colors.common.black,
    shadowOffset: {
      height: dimensions[1],
      width: dimensions[1],
    },
    shadowOpacity: 0.1,
    zIndex: 2,
  },
  overlay: {
    backgroundColor: colors.red,
    padding: dimensions[3],
    position: 'absolute',
    width: '100%',
    zIndex: 10,
  },
  page: {
    flex: 1,
    padding: dimensions[5],
  },
  pagerView: {
    flex: 1,
    zIndex: 1,
  },
  pagerWrap: { flex: 1 },
  pagerheader: {
    gap: dimensions[3],
    paddingRight: dimensions[5],
  },
  piLottie: {
    height: 200,
    width: 160,
  },
  piLottieWrap: {
    backgroundColor: colors.red,
    borderRadius: borderRadii.lg,
    overflow: 'hidden',
  },
  selectedChip: {
    backgroundColor: colors.background.tidalGreen,
  },
  selectedChipText: {
    color: colors.typography.vampireBlack,
  },
  shareButton: {
    alignSelf: 'center',
  },
  tipWrapper: { bottom: 22, position: 'absolute', right: 10 },
  title: { color: colors.common.white, textAlign: 'center' },
  titleImage: {
    aspectRatio: 260 / 40,
    height: 40,
    marginBottom: dimensions[3],
  },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii['full'],
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tooltipText: { color: colors.primary.blueShadesBlue_8 },
  tooltipWrapper: { position: 'absolute', right: 8, top: 156 },
  wrapper: {
    flex: 1,
  },
});

export default styles;
