import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  GTMaruFont,
} from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';

const bgColor = '#0E1A1D';
const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  bodyWrap: {
    flex: 1,
  },
  buttonWrap: {
    backgroundColor: colors.typography.vampireBlack,
    gap: dimensions[2],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  cancelText: {
    color: colors.typography.onyx,
    padding: dimensions[1],
    textAlign: 'center',
  },
  carousel: {
    marginHorizontal: 20,
    overflow: 'visible',
  },
  carouselItem: {
    alignItems: 'center',
    borderRadius: borderRadii.md,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
    width: Dimensions.get('window').width - 40,
  },
  carouselWrap: {
    paddingBottom: dimensions[3],
  },
  crossIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.primary.blueShadesBlue_1,
    borderRadius: dimensions[4],
    borderWidth: borderWidths.normal,
    height: dimensions[8],
    justifyContent: 'center',
    left: 20,
    position: 'absolute',
    zIndex: 3,
  },
  discountTag: {
    color: colors.common.white,
    flex: 1,
  },
  discountTagWrap: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    height: 20,
    left: -28,
    paddingLeft: 4,
    position: 'absolute',
    transform: [{ rotate: '-45deg' }],
    width: 120,
  },
  dot: {
    backgroundColor: colors.background.white + convertBase100ToHex(32),
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  dotActive: {
    backgroundColor: colors.background.tidalGreen,
    borderRadius: 6,
    height: 6,
    width: 12,
  },
  endPlanInfo: {
    color: colors.typography.onyx,
    padding: dimensions[1],
    textAlign: 'center',
  },
  featureRowIcon: {
    aspectRatio: 1,
    height: 24,
  },
  headerIcon: {
    height: '90%',
    top: 4,
    width: '100%',
  },
  headerInside: {
    paddingBottom: dimensions[3],
  },
  headerTitle: {
    alignItems: 'center',
    height: dimensions[8],
    justifyContent: 'center',
  },
  includedListWrap: {
    paddingHorizontal: dimensions[5],
  },
  includedPlanType: {
    color: colors.primary.yaleBlue,
  },
  includedTick: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 30,
    width: 56,
  },
  infoIcon: {
    aspectRatio: 1,
    height: 48,
  },
  infoIconWrap: {
    paddingHorizontal: dimensions[1.5],
    paddingVertical: 5,
    transform: [{ rotate: '180deg' }],
  },
  inheritanceRow: {
    alignItems: 'center',
    backgroundColor: colors.common.white + convertBase100ToHex(12),
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[3],
  },
  offeringInfoView: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    paddingVertical: dimensions[1],
  },
  offeringInfoWrap: {
    alignItems: 'stretch',
    flexDirection: 'row',
  },
  offeringTitle: {
    color: colors.typography.tDisabled,
    flexShrink: 1,
  },
  offerings: {
    justifyContent: 'center',
    paddingTop: dimensions[3],
    width: '100%',
  },
  paginationBWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: dimensions[3],
    position: 'absolute',
    top: 68,
    zIndex: 3,
  },
  paginationWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: dimensions[3],
  },
  planCardWrap: { flex: 1, height: 128 },
  plansWrap: {
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
    width: '100%',
  },
  screenTitle: {
    color: colors.divider.dividerGreenDiv,
    fontFamily: GTMaruFont.Medium,
    letterSpacing: 1.5,
  },
  scrollView: {
    gap: dimensions[8],
    paddingBottom: dimensions[8],
  },
  selectedColumn: {
    backgroundColor: colors.common.white_11,
    borderColor: colors.background.tidalGreen,
    borderLeftWidth: 0.8,
    borderRightWidth: 0.8,
  },
  selectedHeaderBorder: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderTopLeftRadius: borderRadii.sm,
    borderTopRightRadius: borderRadii.sm,
    borderTopWidth: 0.8,
  },
  selectedLastCell: {
    borderBottomLeftRadius: borderRadii.sm,
    borderBottomRightRadius: borderRadii.sm,
    borderBottomWidth: 0.8,
  },
  separatorLine: {
    backgroundColor: colors.common.white + convertBase100ToHex(8),
    bottom: 0,
    height: 0.8,
    position: 'absolute',
    width: '100%',
  },
  termsText: {
    color: colors.typography.onyx,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  termsWrap: {
    padding: dimensions[1],
  },
  unlockMoreBottom: {
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: borderRadii.full,
    height: dimensions[7],
    justifyContent: 'center',
    overflow: 'hidden',
    width: 124,
  },
  unlockMoreContent: {
    backgroundColor: bgColor,
    borderRadius: 16,
    gap: 16,
    margin: 1,
    padding: 12,
  },
  unlockMoreIcon: {
    height: 20,
    width: '100%',
  },
  unlockMoreIconWrap: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  unlockMoreText: {
    color: colors.background.arcticBlue,
    textAlign: 'center',
  },
  unlockMoreWrap: {
    borderRadius: 16,
    marginTop: 28,
    overflow: 'hidden',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
