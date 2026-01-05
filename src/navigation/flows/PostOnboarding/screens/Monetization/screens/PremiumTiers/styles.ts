import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  GTMaruFont,
} from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  bodyWrap: {
    flex: 1,
  },
  buttonWrap: {
    backgroundColor: colors.typography.vampireBlack,
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  carouselItem: {
    alignItems: 'center',
    borderRadius: borderRadii.md,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingVertical: dimensions[2.5],
    width: Dimensions.get('window').width - 40,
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
  headerIcon: {
    height: '100%',
    width: 128,
  },
  headerInside: {
    paddingBottom: dimensions[3],
  },
  headerTitle: {
    alignItems: 'center',
    height: dimensions[8],
    justifyContent: 'center',
  },
  heartDivider: {
    alignSelf: 'center',
    height: 5,
    width: 100,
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
  infoIconWrap: {
    paddingHorizontal: dimensions[1.5],
    paddingVertical: 5,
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
    // minHeight: 30,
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
  paginationWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: dimensions[3],
  },
  planCardWrap: { flex: 1, height: 128 },
  planTitleWrap: {
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  plansWrap: {
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  screenTitle: {
    color: colors.divider.dividerGreenDiv,
    fontFamily: GTMaruFont.Medium,
    letterSpacing: 1.5,
  },
  scrollView: {
    gap: dimensions[8],
    paddingVertical: dimensions[8],
  },
  selectedColumn: {
    backgroundColor: colors.common.white_11,
    borderColor: colors.background.tidalGreen,
    borderLeftWidth: 0.8,
    borderRightWidth: 0.8,
  },
  selectedIncludes: {
    borderLeftWidth: 1.2,
    borderRightWidth: 1.2,
  },
  selectedIncludesHeader: {},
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
  whatsIncluded: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
