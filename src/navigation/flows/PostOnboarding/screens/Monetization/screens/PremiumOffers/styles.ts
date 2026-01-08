import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  GTMaruFont,
} from '@foundation';
import { StyleSheet } from 'react-native';

const DIVIDER_COLOR = '#5C616685';
const PRICE_TEXT = '#8B8B8B';
const SELECTED_CARD = '#272727';

const styles = StyleSheet.create({
  bottomContainer: {
    backgroundColor: colors.typography.vampireBlack,
    gap: dimensions[3],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  contentWrap: {
    flex: 1,
  },
  crossIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.typography.onyx,
    borderRadius: dimensions[4],
    borderWidth: borderWidths.normal,
    height: dimensions[8],
    justifyContent: 'center',
    left: 20,
    position: 'absolute',
    zIndex: 3,
  },
  crown: {
    aspectRatio: 1,
    height: 60,
    marginBottom: dimensions[3],
  },
  crownIcon: {
    bottom: 1,
    height: 20,
    width: 16,
  },
  dayOffer: {
    color: colors.common.black,
    fontFamily: GTMaruFont.Medium,
    fontSize: 14,
    letterSpacing: 1.5,
    lineHeight: 24,
  },
  divider: {
    backgroundColor: DIVIDER_COLOR,
    height: '100%',
    width: 1,
  },
  fixedImageWrap: {
    height: 388,
    width: '100%',
  },
  gradient: {
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: dimensions[2],
    marginVertical: dimensions[4],
    paddingVertical: 4,
    width: '100%',
  },
  greenText: {
    color: colors.background.tidalGreen,
    textAlign: 'center',
  },
  headerInside: {
    left: 0,
    position: 'absolute',
    right: 0,
    zIndex: 5,
  },
  headerTitle: {
    alignItems: 'center',
    height: dimensions[8],
    justifyContent: 'center',
    width: '100%',
  },
  headerWrapper: {
    flex: 1,
  },
  heartDivider: {
    alignSelf: 'center',
    height: 4,
    opacity: 0.5,
    width: 100,
  },
  image: {
    height: '100%',
    width: '100%',
  },
  includedListWrap: {
    paddingHorizontal: dimensions[5],
  },
  infoIconWrap: {
    paddingHorizontal: dimensions[1.5],
    paddingVertical: 5,
    transform: [{ rotate: '180deg' }],
  },
  insideWrap: {
    flex: 1,
  },
  offInfoWrap: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'flex-end',
    paddingBottom: dimensions[5],
  },
  offText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  offeringIcon: {
    aspectRatio: 1,
    height: dimensions[6],
  },
  offeringInfoView: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  offeringInfoWrap: {
    alignItems: 'center',
  },
  offeringTitle: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  offerings: {
    gap: dimensions[2],
    justifyContent: 'center',
    paddingTop: dimensions[3],
    width: '100%',
  },
  originalPricePrice: {
    color: colors.typography.blueDisabled,
    textDecorationLine: 'line-through',
  },
  originalPriceTitle: {
    color: colors.typography.blueDisabled,
    textAlign: 'center',
  },
  originalPriceWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderColor: colors.primary.yaleBlue,
    borderRadius: 11,
    borderWidth: 1,
    height: 22,
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    position: 'absolute',
    top: -11,
  },
  overlay: StyleSheet.absoluteFillObject,
  pipCrown: {
    aspectRatio: 1,
    height: 54,
    marginBottom: dimensions[2],
  },
  planCardSelected: {
    backgroundColor: SELECTED_CARD,
    borderColor: colors.background.tidalGreen,
    borderWidth: 0.8,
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
  premiumIcon: {
    aspectRatio: 1,
    height: dimensions[15],
  },
  premiumIconWrap: {
    backgroundColor: colors.common.white_11,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[3],
    overflow: 'hidden',
    padding: dimensions[2.5],
  },
  premiumIcons: {
    aspectRatio: 1,
    height: dimensions[11],
  },
  premiumText: {
    color: colors.semantics.cosmicYellowYellow_1,
    textAlign: 'center',
  },
  priceCardOriginalPrice: {
    color: PRICE_TEXT,
    textAlign: 'center',
    textDecorationLine: 'line-through',
  },
  scrollView: {
    gap: dimensions[5],
    paddingBottom: dimensions[2],
  },
  singleDayWrap: {
    alignItems: 'center',
    bottom: 0,
    position: 'absolute',
    width: '100%',
  },
  tDisabled: {
    borderColor: colors.typography.tDisabled,
  },
  welcomeOffer: {
    color: colors.background.white,
    fontFamily: GTMaruFont.Medium,
    fontSize: 14,
    letterSpacing: 1.5,
    lineHeight: 24,
  },
  whatsIncluded: {
    color: colors.common.white,
    textAlign: 'center',
  },
  whiteText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    backgroundColor: colors.typography.vampireBlack,
    flex: 1,
  },
});

export default styles;
