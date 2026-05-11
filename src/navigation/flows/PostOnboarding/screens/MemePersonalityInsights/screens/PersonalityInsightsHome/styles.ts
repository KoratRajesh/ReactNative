import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  stroke,
} from '@foundation';

import { StyleSheet } from 'react-native';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  allInsiteTitle: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  allInsiteWrap: { gap: 12 },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bottomsheet: {
    backgroundColor: colors.primary.blueShadesBlue_0,
  },
  cardsWrap: {
    gap: 24,
    justifyContent: 'center',
    paddingTop: dimensions[5],
    zIndex: 1,
  },
  chip: {
    alignItems: 'center',
    backgroundColor: colors.common.white + convertBase100ToHex(8),
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['full'],
    flexDirection: 'row',
    gap: dimensions[1],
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
  emptyHeaderButtons: {
    justifyContent: 'space-between',
    paddingRight: dimensions[5],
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
  gradientHeaderBg: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  headerGradient: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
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
    zIndex: 2,
  },
  insideWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    paddingTop: dimensions[20],
  },
  listItem: {
    paddingVertical: dimensions[5],
  },
  loaderWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  lottie: { aspectRatio: 1, height: dimensions[15] },
  menuWrapper: {
    elevation: dimensions[1],
    flexDirection: 'row',
    gap: dimensions[3],
    paddingLeft: dimensions[5],
    shadowColor: colors.common.black,
    shadowOffset: {
      height: dimensions[1],
      width: dimensions[1],
    },
    shadowOpacity: 0.1,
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
    gap: dimensions[5],
    paddingRight: dimensions[5],
  },
  selectedChip: {
    backgroundColor: colors.background.white + convertBase100ToHex(20),
  },
  selectedChipText: {
    color: colors.background.tidalGreen,
  },
  shareButton: {
    alignSelf: 'center',
  },
  shareCardWrapper: {
    borderRadius: borderRadii.lg,
    left: -9999,
    marginHorizontal: dimensions[5],
    opacity: 1,
    overflow: 'hidden',
    position: 'absolute',
    top: -9999,
  },
  sheetHandle: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 6,
    opacity: 0.12,
    width: 52,
  },
  tipWrapper: { bottom: 22, position: 'absolute', right: 10 },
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
